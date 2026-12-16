// A design's content for a dashboard event: the design's demo content,
// overlaid with the event's details (the per-design mapping lives in
// site/invitationPrefill.js, shared with the public /i/:code page), then
// the user's own edits from the editor, which always win (see
// InvitationStudio.jsx).
import { INVITATION_DEFAULTS, INVITATION_SECTIONS } from '../../site/invitationDefaults';
import { deepMerge, diffData, setByPath } from '../../site/invitations/shared/pathUtils';
import * as actions from './actions';
import { prefillFromEvent } from '../../site/invitationPrefill';
import { withRealDates } from '../../site/demoDates';
import { detailFields, detailsFromContent } from '../../site/invitationDetails';
import { findDesign } from '../../site/designCatalog';
import { fromISO } from '../utils/format';

export { prefillFromEvent };

// One design's content for one event, as every dashboard view shows it:
//   base    — the design's demo content overlaid with the event's details
//   saved   — the user's own edits (diffs against base), if any
//   content — base + saved, i.e. what the guest would actually see
// Used by both the editor (InvitationStudio) and the live preview on
// «Իմ հրավերը», so the two can never disagree.
// The demo's own dates (the reply deadline, «հունիսի 12-ին») become the
// real ones in both (site/demoDates.js), as on the guest's page — so an
// edit elsewhere never saves the date as the user's own text.
// An event whose date isn't known yet (ev.dateUnset, data/sync.js) gives
// the invitation no date: it keeps the design's sample until one is set.
export function eventDesignContent(slug, ev) {
  const defaults = INVITATION_DEFAULTS[slug];
  if (!defaults) return null;
  const known = ev.dateUnset ? { ...ev, date: undefined, inv: { ...ev.inv, deadline: undefined } } : ev;
  const real = (c) => withRealDates(slug, 'hy', c, { deadline: known.inv?.deadline });
  const base = real(deepMerge(defaults, prefillFromEvent(slug, known)));
  const saved = ev.inv.designContent?.[slug];
  return { base, saved, content: real(deepMerge(base, saved)) };
}

// The design's declared sections (site/invitations/<design>/sections.js) —
// what the editor offers for it, and nothing else.
export const designSections = (slug) => INVITATION_SECTIONS[slug] || [];

// ---------------------------------------------------------------------------
// One date, one set of names: what the invitation shows that comes from the
// event (the date and time, the names, the places) is kept in the event
// itself, never as an invitation-only edit. Editing it in the invitation
// changes the event (and so the countdown, the menu, the share text…);
// editing the event's details shows in the invitation.
// ---------------------------------------------------------------------------
const str = (v) => (v == null ? '' : String(v).trim());
const PERSON = { p1: ['person1', 'first'], p2: ['person2', 'first'], one: ['celebrant', 'first'], age: ['celebrant', 'age'], child: ['child', 'first'], father: ['parents', 'father'], mother: ['parents', 'mother'] };
const nameOf = (ev) => {
  const p1 = str(ev.person1?.first), p2 = str(ev.person2?.first);
  return p1 && p2 ? `${p1} & ${p2}` : str(ev.celebrant?.first) || str(ev.child?.first) || '';
};

// The event's own values that changed from `before` to `after` (details as
// invitationDetails.js reads them out of a content), written into the
// event. A value equal to the design's sample is not the customer's: left
// out. → whether the date changed.
function toEvent(ev, slug, before, after) {
  const demo = detailsFromContent(slug, INVITATION_DEFAULTS[slug]) || {};
  const changed = (k) => str(after[k]) && str(after[k]) !== str(before[k]) && str(after[k]) !== str(demo[k]);
  const oldName = nameOf(ev);
  let dateChanged = false;
  if (changed('eventDate') && /^\d{4}-\d{2}-\d{2}$/.test(str(after.eventDate))) {
    ev.date = fromISO(str(after.eventDate)); ev.dateUnset = false; dateChanged = true;
    const main = (ev.milestones || []).find(m => m.main); if (main) main.date = ev.date;
  }
  if (changed('eventTime') && /^\d{2}:\d{2}$/.test(str(after.eventTime))) ev.time = str(after.eventTime);
  // a date set on an event with no time yet: the time the invitation shows
  // becomes the event's, or the date would stay behind as an invitation-only edit
  else if (dateChanged && !str(ev.time) && /^\d{2}:\d{2}$/.test(str(after.eventTime))) ev.time = str(after.eventTime);
  for (const [k, [obj, field]] of Object.entries(PERSON)) {
    if (!changed(k)) continue;
    ev[obj] = { ...(ev[obj] || {}), [field]: k === 'age' && /^\d+$/.test(str(after[k])) ? +after[k] : str(after[k]) };
  }
  if (changed('company')) ev.company = str(after.company);
  if (changed('title')) ev.title = str(after.title);
  // the event's name follows the names, unless the customer named it otherwise
  else if (nameOf(ev) && nameOf(ev) !== oldName && (!str(ev.title) || str(ev.title) === oldName)) ev.title = nameOf(ev);
  [0, 1].forEach((i) => {
    const parts = ['name', 'address', 'time'].filter((p) => changed(`place${i}.${p}`));
    if (!parts.length) return;
    ev.locations = ev.locations || [];
    if (!ev.locations[i]) ev.locations[i] = { id: `l${Date.now().toString(36)}${i}`, kind: 'Վայր', name: '', address: '', time: '' };
    for (const p of parts) ev.locations[i][p] = str(after[`place${i}.${p}`]);
  });
  if (dateChanged) actions.fixDeadline(ev, true);
  return dateChanged;
}

// Save the whole edited content (the in-place editors hand over a complete
// object): the event's own values go to the event, the rest is stored as a
// diff against the event-derived base.
export function saveDesignEdit(ev, slug, next, before = eventDesignContent(slug, ev).content) {
  if (detailFields(slug)) {
    const a = detailsFromContent(slug, before), b = detailsFromContent(slug, next);
    if (a && b) toEvent(ev, slug, a, b);
  }
  actions.saveDesignContent(ev, slug, diffData(eventDesignContent(slug, ev).base, next));
  return eventDesignContent(slug, ev).content;
}

// Events saved before this rule kept the invitation's own date / names
// apart from the event's: once, when loaded, the invitation's values win
// and move into the event. A deadline after the event moves before it.
// → whether the event changed.
export function unifyEventDates(ev) {
  let changed = false;
  const slug = findDesign(ev.inv?.design)?.previewSlug;
  if (!ev.inv.datesUnified) {
    ev.inv.datesUnified = true;
    changed = true;
    const view = slug && eventDesignContent(slug, ev);
    if (view?.saved) saveDesignEdit(ev, slug, view.content, view.base);
  }
  if (!ev.dateUnset && ev.inv.deadline instanceof Date && ev.date instanceof Date && ev.inv.deadline > ev.date) {
    actions.fixDeadline(ev, false);
    changed = true;
  }
  return changed;
}

// Whether the invitation still shows the design's samples for the title /
// names, the date or the place — what a customer must fill in before sending.
export function hasSampleData(ev) {
  const slug = findDesign(ev.inv?.design)?.previewSlug;
  if (!slug || !detailFields(slug)) return false;
  const demo = detailsFromContent(slug, INVITATION_DEFAULTS[slug]) || {};
  const now = detailsFromContent(slug, eventDesignContent(slug, ev).content) || {};
  const keys = ['p1', 'p2', 'one', 'child', 'company', 'title', 'eventDate', 'place0.name'];
  return keys.some((k) => str(demo[k]) && str(now[k]) === str(demo[k]));
}

// The time the invitation shows (its own, or the design's sample when the
// event has none) — what the dashboard's countdown counts to. 'HH:MM' or ''.
export function invitationTime(ev) {
  const slug = findDesign(ev.inv?.design)?.previewSlug;
  if (!slug || !detailFields(slug)) return '';
  return str((detailsFromContent(slug, eventDesignContent(slug, ev).content) || {}).eventTime);
}

// The editor section that holds the invitation's date (for «Նշել ամսաթիվը»).
export const dateSectionOf = (ev) => {
  const slug = findDesign(ev.inv?.design)?.previewSlug;
  return (slug && detailFields(slug)?.fields.find((f) => f.key === 'eventDate')?.group) || null;
};

// Set one field (or `hidden.<id>`) — what the dashboard's section editor uses.
export function setDesignField(ev, slug, path, value) {
  return saveDesignEdit(ev, slug, setByPath(eventDesignContent(slug, ev).content, path, value));
}

// The name the dashboard preview personalizes the greeting with: the first
// guest on the list, so the organizer sees how a real guest's link reads.
export const sampleGuestName = (ev) => ev.guests?.find(g => g.first)?.first || 'Աննա';
