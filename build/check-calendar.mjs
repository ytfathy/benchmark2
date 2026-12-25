/* Checks the calendar's ticks and the moving of unfinished lessons, on simulated dates. Run: node build/check-calendar.mjs */
import fs from 'fs';
import assert from 'assert';
const html = fs.readFileSync(new URL('../Before Day of Exam/calendar.html', import.meta.url), 'utf8');
const code = html.match(/<script>\{([\s\S]*?)\/\* ---- page ---- \*\//)[1];
let store = null;
const localStorage = { getItem: () => store, setItem: (_, v) => { store = v; } };
const open = day => new Function('localStorage', 'Date', code + ';return{D,ITEMS,st,at,rows,tick,tally,times,hours,study,due}')(localStorage,
  class extends Date { constructor(...a) { a.length ? super(...a) : super(day + 'T10:00'); } });
const idx = (c, d) => c.D.findIndex(x => x.d === d);
const slots = (c, i) => c.times(i, c.rows(i).map(r => r.it));
const doDay = (c, d, keep = () => true) => { for (const r of c.rows(idx(c, d))) if (r.away == null && !c.st.done[r.key] && keep(r)) c.tick(r, true); };

let c = open('2026-12-25');
assert.deepEqual(c.st.moved, {}, 'nothing moves on day one');
assert.equal(new Set(c.ITEMS.map(i => i.id)).size, c.ITEMS.length, 'ids are unique');
doDay(c, '2026-12-25', r => r.it.k !== 'ar');                 // Arabic left undone
c = open('2026-12-26');
const moved = c.ITEMS.filter(i => c.st.moved[i.id]);
assert.deepEqual(moved.map(i => i.k), ['ar', 'ar'], 'only the unfinished lessons move');
for (const i of moved) assert(!c.D[c.at(i)].rev.length && c.at(i) >= 1 && c.at(i) < idx(c, '2027-01-02'));
{ const [a, b] = c.tally(0); assert.equal(b - a, 2, 'a day with moved lessons is not shown as finished'); }
const before = JSON.stringify(c.st.moved); c = open('2026-12-26'); assert.equal(JSON.stringify(c.st.moved), before, 'reopening does not reshuffle');
// ticking it late on its old day brings it back; unticking sends it out again
let r = c.rows(0).find(r => r.away != null); c.tick(r, true); assert.equal(c.at(r.it), 0);
c.tick(c.rows(0).find(q => q.it === r.it), false); assert(c.at(r.it) >= 1);

// the plan itself: every lesson is studied before the review day of its first test
store = null; c = open('2026-12-25');
for (const i of c.ITEMS) if (!i.s.includes('ما سبق')) { const e = c.due(i.k, i.from); assert(e > 0 && !c.D[i.from].rev.length && c.D[e - 1].rev.includes(i.k) && i.from < e - 1, i.id); }
/* On every date, whichever days were missed: no lesson is ever moved onto a review day or past its test,
   and an overdue lesson stays behind only when no study day is left. */
const sound = (c, t) => { for (const i of c.ITEMS) {
  const n = c.at(i), e = c.due(i.k, t); if (e < 0) continue;
  if (n !== i.from) { assert(!c.D[n].rev.length, i.id + ' moved to a review day'); if (n >= t) { assert(n < c.due(i.k, t), i.id + ' after its test'); assert(c.rows(n).some(q => q.it === i && q.away == null)); } }
  if (!c.st.done[i.id] && n < t) assert(!c.study(t, e).length, i.id + ' left behind on ' + c.D[t].d);
} };
store = null; for (const { d } of c.D) { const k = open(d); sound(k, idx(k, d)); }        // nothing is ever ticked
for (let m = 0; m < 20; m++) { store = null; c.D.forEach(({ d }, n) => { const k = open(d); sound(k, n); if (n !== m) doDay(k, d); }); }   // one day is missed
for (let run = 0, seed = 7; run < 40; run++) { store = null; c.D.forEach(({ d }, n) => { const k = open(d); sound(k, n); doDay(k, d, () => (seed = seed * 16807 % 2147483647) % 100 < 75); }); }   // a quarter is left undone
// a tick on a review day also counts as studied, and can be undone
store = null; c = open('2026-12-29'); r = c.rows(4)[0]; c.tick(r, true); assert(c.st.done[r.it.id]); c.tick(r, false); assert(!c.st.done[r.it.id]);
store = '{bad'; open('2026-12-25');
// every lesson has a time slot inside the day's study hours, with no overlap
store = null; c = open('2026-12-25');
c.D.forEach((x, i) => {
  const t = slots(c, i); assert(t.every(Boolean), `${x.d}: not enough time`);
  t.forEach(([a, b], n) => { assert(b > a && c.hours(x).some(([p, q]) => a >= p && b <= q), `${x.d}: outside study hours`); if (n) assert(a >= t[n - 1][1], `${x.d}: overlap`); });
  if (x.date.getDay() < 5 && x.d !== '2027-01-07' && t.length) assert(t[0][0] === 990 && t.at(-1)[1] <= 1170, `${x.d}: school day`);
  const h = m => `${m / 60 | 0}:${String(m % 60).padStart(2, '0')}`;
  if (t.length) console.log(x.d, t.length, 'items', h(t[0][0]), '-', h(t.at(-1)[1]), x.rev.length ? `review, ${t[0][1] - t[0][0]} min each` : '');
});
// two missed days: the quiz subjects still get their time on the 27th
store = null; open('2026-12-25'); c = open('2026-12-27');
{ const i = idx(c, '2026-12-27'), t = slots(c, i); c.rows(i).forEach((r, n) => { if (['de', 'sci'].includes(r.it.k)) assert(t[n], r.it.id + ' has no time before its quiz'); }); }
// report: one whole missed day, everything else done: lessons never studied before the exam night
for (let m = 0; m < 14; m++) {
  store = null; let night = 0, noSlot = 0;
  open('2026-12-25').D.forEach(({ d }, n) => { const k = open(d);
    if (k.D[n].rev.length) night += k.rows(n).filter(q => !k.st.done[q.it.id] && !k.D[q.it.from].rev.length).length;
    else if (n > m) noSlot += slots(k, n).filter(v => !v).length;
    if (n !== m) doDay(k, d); });
  console.log('miss', c.D[m].d, '-> new on a review night:', night, '| over the day\'s hours:', noSlot);
}
console.log('calendar OK');
