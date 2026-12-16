// Persists events to Supabase whenever the dashboard's existing bump()
// signal fires — see state/DashboardContext.jsx. Deliberately NOT a full
// rewrite of actions.jsx into async calls: every mutation already ends in
// bump() today, so hooking there gives real persistence with no change to
// the ~30 existing mutation functions or the pages that call them. Writes
// are debounced and skipped when nothing actually changed since the last
// save (so, e.g., opening a menu — which also calls bump() — doesn't hit
// the network).
//
// Two devices, one event: every save is conditional on the row's
// `updated_at` being the one this device last read or wrote. If another
// device saved in between, nothing is written; the server's version is
// read, merged three ways with ours (base = what we last saved — see
// merge3 below) and saved again. Saves of one event run one after another.
//
// A save that fails stays pending: the dashboard shows it (onSyncStatus),
// it is retried after 5, 15 and 30 seconds, when the browser is back
// online, and by hand. Pending saves are flushed when the tab is hidden
// and before signing out; leaving the page with one still pending warns.
import { supabase, isSupabaseConfigured } from '../../lib/supabaseClient';
import { toISO, fromISO, addDays } from '../utils/format';

let client = isSupabaseConfigured ? supabase : null;
// tests/dashboard/sync.test.js: an in-memory stand-in for the database
export function setSyncClient(c) { client = c; }

let ownerId = null;
const timers = new Map(); // event id -> pending debounce timer, so editing event A then B within the debounce window can't cancel A's pending save
const saved = new Map(); // event id -> { serialized, base, updatedAt }: what this device last read or wrote
const chains = new Map(); // event id -> the save in progress (saves of one event never overlap)
const waiting = new Map(); // event id -> event with a change not saved yet (debounced, in flight or failed)
const failed = new Set(); // event ids whose last save failed

export function setSyncOwner(id) { ownerId = id; }
const ready = () => !!client && !!ownerId;

// ---------------------------------------------------------------------------
// A Supabase row ↔ the dashboard's event object
// ---------------------------------------------------------------------------

// Rebuilds one dashboard-shaped event object from a Supabase row. The
// dashboard's existing code (selectors, actions, every page) all work on
// plain objects shaped like mockEvents.js's addEvent() and assume
// ev.guests/groups/locations/etc. are always arrays/objects, never
// missing — a brand-new row (the handle_new_user() trigger inserts
// `data: {}`) needs those same defaults backfilled here, or every page
// that reads e.g. ev.guests.length would throw on first load.
// jsonb round-trips Date values as ISO strings, so every Date-typed field
// nested inside row.data needs reviving back into a real Date — pages like
// EventDashboard/Rsvp/Guests call .getDate()/dayDiff()/arithmetic on these
// unconditionally and would throw on the raw string.
const reviveDate = v => v ? new Date(v) : v;

function reviveEventDates(ev) {
  ev.inv.deadline = reviveDate(ev.inv.deadline);
  ev.inv.published = reviveDate(ev.inv.published);
  ev.milestones.forEach(m => { m.date = reviveDate(m.date); });
  ev.guests.forEach(g => { g.at = reviveDate(g.at); g.reminded = reviveDate(g.reminded); g.inviteSentAt = reviveDate(g.inviteSentAt); g.inviteOpenedAt = reviveDate(g.inviteOpenedAt); });
  return ev;
}

// An event with no date yet (an order without one) is marked `dateUnset`:
// its `date` is only a placeholder for the code that needs a Date, never
// shown («Ամսաթիվը նշված չէ») and never saved.
export function rowToEvent(row) {
  const dateUnset = !row.event_date && !row.data.date;
  const date = row.event_date ? fromISO(row.event_date) : (row.data.date ? new Date(row.data.date) : addDays(new Date(), 60));
  const defaults = {
    guests: [], groups: [], locations: [], schedule: [], milestones: [], customVenueTypes: [],
    description: '',
    info: { dress: '', dressColors: ['#6B1D2C'], kids: '', parking: '', maxPlus: 2, extra: '' },
    // deadline must be a real Date, never null — several pages compute
    // dayDiff(ev.inv.deadline, TODAY) unconditionally (not just once
    // published), same invariant mockEvents.js's seed data always upheld.
    inv: {
      slug: row.id, status: 'draft', published: null, deadline: addDays(date, -14), message: '',
      langs: ['hy'], rsvp: true, views: 0, personalize: true,
      greeting: 'Սիրով հրավիրում ենք Ձեզ, {name}, մեր հատուկ օրը միասին նշելու',
    },
  };
  return reviveEventDates({
    ...defaults, ...row.data,
    id: row.id, owner: row.owner_mode, type: row.type, title: row.title, date, dateUnset,
  });
}

// What is compared and saved: the type, the title, the date (as
// YYYY-MM-DD) and everything else (data).
function snapshot(ev) {
  const { id, owner, type, title, date, dateUnset, ...rest } = ev;
  const day = date && !dateUnset ? toISO(date) : null;
  return { id, owner, type, title, date: day, rest, serialized: JSON.stringify({ type, title, date: day, data: rest }) };
}

// Called right after a fresh fetch (with the row's updated_at) so the first
// bump() after loading doesn't immediately re-save the data just read.
export function markSaved(ev, updatedAt = null) {
  const { id, serialized } = snapshot(ev);
  saved.set(id, { serialized, base: JSON.parse(serialized), updatedAt });
}

// ---------------------------------------------------------------------------
// The three-way merge: base (what this device last saved), mine (now) and
// theirs (the server's, saved by another device since)
// ---------------------------------------------------------------------------

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const LISTS = ['guests', 'groups', 'tables', 'locations', 'schedule', 'milestones'];
const NESTED = ['inv', 'info'];
const HIGHEST = { inv: ['lastReply', 'views'] }; // counters: the larger one

// One value: whoever changed it wins; both — mine.
function pick(b, m, t) {
  if (same(m, b)) return t;
  return m;
}

// An object key by key (keys added or removed on one side stay so).
function mergeObject(b, m, t, highest = []) {
  b = b && typeof b === 'object' ? b : {};
  m = m && typeof m === 'object' ? m : {};
  t = t && typeof t === 'object' ? t : {};
  const out = {};
  for (const k of new Set([...Object.keys(m), ...Object.keys(t), ...Object.keys(b)])) {
    const v = highest.includes(k) && typeof m[k] === 'number' && typeof t[k] === 'number' ? Math.max(m[k], t[k]) : pick(b[k], m[k], t[k]);
    if (v !== undefined) out[k] = v;
  }
  return out;
}

// A list of items with ids: each item merged field by field; one side's
// additions and deletions kept. A deleted item the other side changed is
// kept only if the change is mine.
function mergeList(b, m, t) {
  if (![b, m, t].every((x) => x == null || (Array.isArray(x) && x.every((i) => i && i.id != null)))) return pick(b, m, t);
  const byId = (list) => new Map((list || []).map((i) => [i.id, i]));
  const B = byId(b); const M = byId(m); const T = byId(t);
  const order = [...M.keys(), ...[...T.keys()].filter((id) => !M.has(id))];
  const out = [];
  for (const id of order) {
    const inB = B.has(id); const inM = M.has(id); const inT = T.has(id);
    if (inM && inT) out.push(mergeObject(B.get(id), M.get(id), T.get(id)));
    else if (inM) { if (!inB || !same(M.get(id), B.get(id))) out.push(M.get(id)); } // theirs deleted it
    else if (inT && !inB) out.push(T.get(id)); // theirs added it (mine deleted → gone)
  }
  return out;
}

// base / mine / theirs: { type, title, date, data } as snapshot() makes them.
export function merge3(base, mine, theirs) {
  const b = base || {}; const bd = b.data || {}; const md = mine.data || {}; const td = theirs.data || {};
  const data = {};
  for (const k of new Set([...Object.keys(md), ...Object.keys(td), ...Object.keys(bd)])) {
    let v;
    if (LISTS.includes(k)) v = mergeList(bd[k], md[k], td[k]);
    else if (NESTED.includes(k)) v = mergeObject(bd[k], md[k], td[k], HIGHEST[k]);
    else v = pick(bd[k], md[k], td[k]);
    if (v !== undefined) data[k] = v;
  }
  return {
    type: pick(b.type, mine.type, theirs.type),
    title: pick(b.title, mine.title, theirs.title),
    date: pick(b.date, mine.date, theirs.date),
    data,
  };
}

// The merged result written into the same event object the pages hold.
function applyMerged(ev, merged) {
  const fresh = rowToEvent({ id: ev.id, owner_mode: ev.owner, type: merged.type, title: merged.title, event_date: merged.date, data: merged.data });
  for (const k of Object.keys(ev)) if (!(k in fresh)) delete ev[k];
  Object.assign(ev, fresh);
}

// ---------------------------------------------------------------------------
// Saving
// ---------------------------------------------------------------------------

const changeListeners = new Set(); // after a merge: the pages redraw
const statusListeners = new Set(); // the «not saved yet» bar
let syncStatus = 'ok'; // ok | error | auth
export function onSyncChange(fn) { changeListeners.add(fn); return () => changeListeners.delete(fn); }
export function onSyncStatus(fn) { statusListeners.add(fn); fn(syncStatus); return () => statusListeners.delete(fn); }
function setStatus(s) {
  if (s === syncStatus) return;
  syncStatus = s;
  statusListeners.forEach((fn) => fn(s));
}

// The sign-in has expired: saving again needs a new one.
const isAuthError = (e) => e?.status === 401 || e?.code === 'PGRST301' || /jwt|token.*expired|not authenticated/i.test(e?.message || '');

function rowOf(snap) {
  return { owner_id: ownerId, owner_mode: snap.owner, type: snap.type, title: snap.title, event_date: snap.date, data: snap.rest };
}

// One event, up to 3 rounds of «write → someone else saved → merge».
async function saveEvent(ev) {
  for (let round = 0; round < 3; round++) {
    const snap = snapshot(ev);
    const known = saved.get(ev.id);
    if (known?.serialized === snap.serialized) return;
    if (!known?.updatedAt) {
      // new here: insert (an event another device already made falls through to a merge)
      const { data, error } = await client.from('events').insert({ id: ev.id, ...rowOf(snap) }).select('updated_at').single();
      if (!error) { saved.set(ev.id, { serialized: snap.serialized, base: JSON.parse(snap.serialized), updatedAt: data?.updated_at ?? null }); return; }
      if (error.code !== '23505') throw error;
    } else {
      const { data, error } = await client.from('events').update(rowOf(snap)).eq('id', ev.id).eq('updated_at', known.updatedAt).select('updated_at');
      if (error) throw error;
      if (data?.length) { saved.set(ev.id, { serialized: snap.serialized, base: JSON.parse(snap.serialized), updatedAt: data[0].updated_at }); return; }
    }
    // someone else saved first: theirs, merged with mine, then again
    const { data: row, error } = await client.from('events').select('*').eq('id', ev.id).maybeSingle();
    if (error) throw error;
    if (!row) { saved.set(ev.id, { ...(known || {}), updatedAt: null }); continue; } // deleted there: made again
    const theirs = JSON.parse(snapshot(rowToEvent(row)).serialized);
    const merged = merge3(known?.base || null, JSON.parse(snap.serialized), theirs);
    saved.set(ev.id, { serialized: JSON.stringify(theirs), base: theirs, updatedAt: row.updated_at });
    applyMerged(ev, merged);
    changeListeners.forEach((fn) => fn(ev));
  }
  throw new Error('Siloona: the event kept changing on another device');
}

// Saves of one event, one after another. Never throws: a failure is
// remembered, shown and retried.
export function persistNow(ev) {
  if (!ready() || !ev?.id) return Promise.resolve();
  clearTimeout(timers.get(ev.id));
  timers.delete(ev.id);
  waiting.set(ev.id, ev);
  const run = (chains.get(ev.id) || Promise.resolve()).then(async () => {
    try {
      await saveEvent(ev);
      failed.delete(ev.id);
      if (snapshot(ev).serialized === saved.get(ev.id)?.serialized && !timers.has(ev.id)) waiting.delete(ev.id);
      if (!failed.size) { retries = 0; setStatus('ok'); }
    } catch (e) {
      console.error('Siloona: failed to save event', e);
      failed.add(ev.id);
      setStatus(isAuthError(e) ? 'auth' : 'error');
      scheduleRetry();
    }
  });
  chains.set(ev.id, run);
  run.finally(() => { if (chains.get(ev.id) === run) chains.delete(ev.id); });
  return run;
}

export function schedulePersist(ev) {
  if (!ready() || !ev?.id) return;
  clearTimeout(timers.get(ev.id));
  waiting.set(ev.id, ev);
  const t = setTimeout(() => persistNow(ev), 800);
  t?.unref?.();
  timers.set(ev.id, t);
}

// Everything not saved yet, now (the tab is hidden, signing out, «Փորձել կրկին»).
export function flushPending() {
  return Promise.all([...waiting.values()].map(persistNow));
}
export const hasPending = () => waiting.size > 0;

// Retries after a failure: 5, 15 and 30 seconds, then on `online` or by hand.
const RETRY_AFTER = [5000, 15000, 30000];
let retries = 0;
let retryTimer = null;
function scheduleRetry() {
  if (retryTimer || retries >= RETRY_AFTER.length) return;
  retryTimer = setTimeout(() => { retryTimer = null; retries++; flushPending(); }, RETRY_AFTER[retries]);
  retryTimer?.unref?.();
}
export function retryNow() {
  clearTimeout(retryTimer); retryTimer = null; retries = 0;
  return flushPending();
}

if (typeof window !== 'undefined') {
  window.addEventListener('online', () => { if (failed.size) retryNow(); });
  window.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flushPending(); });
  window.addEventListener('beforeunload', (e) => {
    if (!hasPending()) return;
    e.preventDefault();
    e.returnValue = '';
  });
}

export async function deleteRemote(eventId) {
  saved.delete(eventId);
  waiting.delete(eventId);
  failed.delete(eventId);
  clearTimeout(timers.get(eventId));
  timers.delete(eventId);
  if (!ready()) return;
  const { error } = await client.from('events').delete().eq('id', eventId);
  if (error) console.error('Siloona: failed to delete event', error);
}

export async function persistProfile(data) {
  if (!ready()) return;
  const { error } = await client.from('profiles').update({ data }).eq('id', ownerId);
  if (error) console.error('Siloona: failed to save profile', error);
}
