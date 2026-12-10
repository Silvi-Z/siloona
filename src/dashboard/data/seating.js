// The seating plan of an event: tables on a floor plan and which guest sits
// at which table. Stored with the event itself (events.data in Supabase,
// saved by the usual bump() → sync), so no extra table or API:
//   ev.tables = [{ id, name, shape: 'round' | 'rect', seats, x, y }]
//     x, y — the table's centre on the plan, in % of its width / height
//   guest.table = a table id, or missing / null (no table yet)
// A guest takes 1 + companions seats (ppl).
import { ppl } from './selectors';

export const SHAPES = { round: 'Կլոր', rect: 'Ուղղանկյուն' };
export const DEFAULT_SEATS = { round: 10, rect: 8 };
export const MIN_SEATS = 1;
export const MAX_SEATS = 40;

const tid = () => 't' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

export const tablesOf = (ev) => (Array.isArray(ev.tables) ? ev.tables : []);
export const tableById = (ev, id) => (id ? tablesOf(ev).find((t) => t.id === id) : undefined);
export const guestsAt = (ev, id) => ev.guests.filter((g) => g.table === id);
export const seatedAt = (ev, id) => guestsAt(ev, id).reduce((n, g) => n + ppl(g), 0);
// Guests still to seat: everyone who hasn't declined and has no table.
export const unseated = (ev) => ev.guests.filter((g) => g.rsvp !== 'declined' && !tableById(ev, g.table));

export function seatingStats(ev) {
  const tables = tablesOf(ev);
  const seats = tables.reduce((n, t) => n + t.seats, 0);
  const seated = tables.reduce((n, t) => n + seatedAt(ev, t.id), 0);
  const waiting = unseated(ev).reduce((n, g) => n + ppl(g), 0);
  const over = tables.filter((t) => seatedAt(ev, t.id) > t.seats).length;
  return { tables: tables.length, seats, seated, waiting, over };
}

// «Սեղան N» with the first number not taken yet.
function nextName(ev) {
  const used = new Set(tablesOf(ev).map((t) => t.name));
  let n = tablesOf(ev).length + 1;
  for (let i = 1; i <= n; i++) if (!used.has(`Սեղան ${i}`)) { n = i; break; }
  return `Սեղան ${n}`;
}

// A new table goes to the first free spot of a loose grid on the plan.
function freeSpot(ev) {
  const taken = tablesOf(ev);
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 5; col++) {
      const x = 13 + col * 18.5, y = 18 + row * 22;
      if (!taken.some((t) => Math.abs(t.x - x) < 12 && Math.abs(t.y - y) < 14)) return { x, y };
    }
  }
  return { x: 50, y: 50 };
}

export function addTable(ev, shape = 'round') {
  if (!Array.isArray(ev.tables)) ev.tables = [];
  const t = { id: tid(), name: nextName(ev), shape, seats: DEFAULT_SEATS[shape] || 10, ...freeSpot(ev) };
  ev.tables.push(t);
  return t;
}

export function updateTable(ev, id, patch) {
  const t = tableById(ev, id);
  if (!t) return;
  if ('name' in patch) t.name = String(patch.name).slice(0, 40);
  if ('shape' in patch && SHAPES[patch.shape]) t.shape = patch.shape;
  if ('seats' in patch) t.seats = clamp(Math.round(+patch.seats) || MIN_SEATS, MIN_SEATS, MAX_SEATS);
  if ('x' in patch) t.x = clamp(+patch.x, 0, 100);
  if ('y' in patch) t.y = clamp(+patch.y, 0, 100);
}

// Removing a table frees its guests (they go back to «without a table»).
export function removeTable(ev, id) {
  const t = tableById(ev, id);
  if (!t) return null;
  const freed = guestsAt(ev, id).map((g) => g.id);
  ev.guests.forEach((g) => { if (g.table === id) g.table = null; });
  ev.tables = tablesOf(ev).filter((x) => x.id !== id);
  return { table: t, freed };
}

export function undoRemoveTable(ev, removed) {
  if (!removed) return;
  if (!Array.isArray(ev.tables)) ev.tables = [];
  ev.tables.push(removed.table);
  ev.guests.forEach((g) => { if (removed.freed.includes(g.id) && !g.table) g.table = removed.table.id; });
}

export function seatGuest(ev, guestId, tableId) {
  const g = ev.guests.find((x) => x.id === guestId);
  if (!g) return;
  g.table = tableById(ev, tableId) ? tableId : null;
}

// For «Ձեր սեղանը» on the invitation: the same CSV the seating import reads
// (scripts/seating.example.csv) — guest_name,table_label.
export function seatingCsv(ev) {
  const q = (v) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
  const rows = [];
  for (const t of tablesOf(ev)) for (const g of guestsAt(ev, t.id)) rows.push([`${g.first} ${g.last}`.trim(), t.name]);
  return ['guest_name,table_label', ...rows.map((r) => r.map(q).join(','))].join('\n');
}
