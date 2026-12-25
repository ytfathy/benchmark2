// Collects the questions of the exam topics into "Before Day of Exam/data". The source programs are only read.
// Run from this folder: node build/build.mjs
import fs from 'fs'; import path from 'path'; import vm from 'vm'; import os from 'os'; import assert from 'assert/strict'; import make from './new.mjs'; import mixed from './mixed.mjs'; import lessons from './math.mjs'; import science from './science.mjs'; import deutsch from './german.mjs'; import social from './ess.mjs'; import language from './english.mjs';
const REVIEW = path.join(os.homedir(), 'Desktop/all aaps iee/gr6_review/review-grade6/data');   // the collected Grade 6 bank, used for ESS
const SHOP = 'E:/materials/math6_explain/math-g6-ratios-rates/deliverables/07-assessment';     // Ratio Toolkit Workshop, lessons 5.1-5.5
const OUT = path.resolve(import.meta.dirname, '../Before Day of Exam/data');

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const secs = [], qs = [];
const section = (g, n) => secs.push({ g, n }) - 1;

const shop = JSON.parse(fs.readFileSync(SHOP + '/questions.json', 'utf8')).items, keys = JSON.parse(fs.readFileSync(SHOP + '/answers.json', 'utf8')).items;

/* ---------- workshop questions -> the question types of the app ---------- */
const gcd = (a, b) => b ? gcd(b, a % b) : a;
const lcm = (a, b) => a * b / gcd(a, b);
const table = t => `<table class="rtab"><tr><th>${esc(t.x)}</th><th>${esc(t.y)}</th></tr>${t.given.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('')}</table>`;
function dnl(d) {   // double number line: 0, the given pair, then empty ticks
  const [a, b] = d.marks[0], X = i => 110 + i * 90;
  const row = (y, name, v, dy) => `<text x="45" y="${y + 6}">${esc(name)}</text><path class="ax" d="M100 ${y}H490"/>` + [0, 1, 2, 3, 4].map(i => `<path class="tk" d="M${X(i)} ${y - 8}v16"/>` + (i < 2 ? `<text x="${X(i)}" y="${y + dy}">${i ? v : 0}</text>` : '')).join('');
  return `<svg class="nl dnl" viewBox="0 0 500 140" role="img" aria-label="Double number line: ${a} ${esc(d.top)} lines up with ${b} ${esc(d.bottom)}">${row(45, d.top, a, -16)}${row(95, d.bottom, b, 30)}</svg>`;
}
const graph = (g, points) => grid(g, [0, 0], points);   // the same grid with the ratio line drawn on it, only to read
function grid(g, want, points) {
  if (!Array.isArray(want[0])) want = [want];
  const nx = g.xmax / g.xstep, ny = g.ymax / g.ystep, X = i => 80 + i * 56, Y = j => 30 + (ny - j) * 48, H = Y(0) + 62, a = []; let s = '';
  for (let i = 0; i <= nx; i++) s += `<path class="gl" d="M${X(i)} ${Y(ny)}V${Y(0)}"/><text x="${X(i)}" y="${Y(0) + 26}">${i * g.xstep}</text>`;
  for (let j = 0; j <= ny; j++) s += `<path class="gl" d="M${X(0)} ${Y(j)}H${X(nx)}"/><text x="56" y="${Y(j) + 6}">${j * g.ystep}</text>`;
  s += `<path class="ax" d="M${X(0)} ${Y(ny)}V${Y(0)}H${X(nx)}"/><text x="${X(nx / 2)}" y="${H - 8}">${esc(g.xlabel)}</text><text transform="translate(18 ${Y(ny / 2)}) rotate(-90)">${esc(g.ylabel)}</text>`;
  if (points) { s += `<path d="M${X(0)} ${Y(0)}L${X(points)} ${Y(points)}" stroke="var(--c)" stroke-width="3"/>`; for (let i = 0; i <= points; i++) s += `<circle cx="${X(i)}" cy="${Y(i)}" r="7" fill="var(--c)"/>`;
    return `<svg class="nl grid" viewBox="0 0 ${X(nx) + 34} ${H}" role="img" aria-label="Graph of ${esc(g.ylabel)} against ${esc(g.xlabel)}: a straight line through ${Array.from({ length: points + 1 }, (_, i) => `(${i * g.xstep}, ${i * g.ystep})`).join(', ')}">${s}</svg>`; }
  for (let i = 0, v = 0; i <= nx; i++) for (let j = 0; j <= ny; j++, v++) { const x = i * g.xstep, y = j * g.ystep; if (want.some(p => p[0] === x && p[1] === y)) a.push(v);
    s += `<g class="hit" data-v="${v}" tabindex="0" role="button" aria-pressed="false" aria-label="(${x}, ${y})"><circle cx="${X(i)}" cy="${Y(j)}" r="22" fill="transparent"/><circle class="ghost" cx="${X(i)}" cy="${Y(j)}" r="9"/></g>`; }
  assert.equal(a.length, want.length, 'point is not on the grid');
  return { t: 'graph', svg: `<svg class="nl grid" viewBox="0 0 ${X(nx) + 34} ${H}">${s}</svg>`, a, r: want.map(p => `(${p[0]}, ${p[1]})`).join(', ') };
}
function fromShop(x, s) {
  const key = keys[x.id], out = [], typed = [];
  const num = (a, o = {}) => ({ k: 'num', a, ...o });
  for (const p of x.parts) {
    const k = key.parts[p.pid], lab = p.label ? esc(p.label) : undefined;
    if (p.type === 'number') typed.push(num(k.value, { lab, ...(p.unit === '$' ? { pre: '$' } : p.unit ? { post: esc(p.unit) } : {}), ...(k.money ? { show: Number.isInteger(k.value) ? String(k.value) : k.value.toFixed(2) } : {}) }));
    else if (p.type === 'tape') p.names.forEach((n, i) => typed.push(num(k.value[i], { lab: `${n} tape: number of boxes` })));
    else if (p.type === 'ratio' || p.type === 'ratio3') {
      const note = gcd(...k.value) > 1 ? ' (do not simplify)' : '';
      for (const sep of p.type === 'ratio' ? [':'] : ['to', ':', '/']) typed.push(num(k.value[0], { lab: (p.type === 'ratio' ? lab || 'Ratio' : `${p.label === 'Write it three ways' ? 'Ratio' : lab.replace(', three ways', '')} with “${sep}”`) + note }), num(k.value[1], { pre: `<b>${sep}</b>` }));
    }
    else if (p.type === 'choice') { const right = k.options || [k.option], o = p.options.map(o => esc(o.text)), a = p.options.flatMap((o, i) => right.includes(o.id) ? i : []);
      // One option at a time can be chosen in the workshop, although two tools are accepted there: ask for both here.
      out.push({ sub: a.length > 1 ? 'Which tools fit? Choose two.' : lab, t: 'mc', o, a }); }
    else if (p.type === 'point') out.push({ sub: x.parts.length > 1 ? 'Plot the point for the last number of ' + p.grid.xlabel.toLowerCase() + ` (${p.grid.xmax}).` : undefined, ...grid(p.grid, k.value) });
    else if (p.type === 'match') out.push({ t: 'match', p: p.left.map(l => [esc(l.text), esc(p.right.find(r => r.id === k.pairs[l.id]).text)]) });
    else throw new Error(x.id + ': type ' + p.type);
  }
  if (typed.length) out.unshift({ t: 'in', p: typed });
  return out.map(({ sub, ...q }, i) => ({ id: x.id + (i ? '-' + i : ''), s, q: esc(x.prompt) + (sub ? `<br>${sub}` : ''), vis: x.table ? table(x.table) : x.dnl ? dnl(x.dnl) : undefined, h: esc(key.hints[0]), x: esc(key.explanation), ...q }));
}

/* ---------- collect ---------- */
const report = [];
for (const L of lessons(path.join(REVIEW, '../../../Math_Grade_6_Final'))) { const s = section(L.g, L.n); for (const q of L.qs) qs.push({ s, ...q }); report.push({ module: L.g, lesson: L.n, total: L.qs.length }); }
{ // One lesson for everything that is not in the main program: the mixed review, the questions written in new.mjs and the Ratio Workshop.
  // Not collected: readiness questions (S0, before the unit) and questions the workshop itself retired.
  const s = section('Mixed Review', 'Mixed Review'), from = qs.length;
  for (const q of [...mixed(grid), ...make({ grid, graph, dnl, table, lcm }).flat().flatMap(f => f.qs)]) qs.push({ s, ...q });
  for (const x of shop) if (!x.retired && x.station !== 'S0') qs.push(...fromShop(x, s));
  report.push({ module: 'Mixed Review', lesson: 'Mixed Review', total: qs.length - from });
}

/* ---------- checks: stop before writing anything wrong ---------- */
assert.equal(new Set(qs.map(q => q.id)).size, qs.length, 'repeated id');
assert.equal(shop.filter(x => !x.retired && x.station !== 'S0').every(x => qs.some(q => q.id === x.id)), true, 'a workshop question is missing');
const same = new Map();
for (const q of qs) {
  if (q.t === 'mc') assert(q.a.length && q.a.every(i => i in q.o) && new Set(q.o).size === q.o.length, q.id);
  if (q.t === 'in') assert(q.p.length && q.p.every(p => Number.isFinite(p.a)), q.id);
  const k = [q.q, q.p?.[0].pre, q.p?.[0].post, q.vis, q.svg, q.t, q.o && [...q.o].sort()].join('|'), a = JSON.stringify(q.t === 'mc' ? q.a.map(i => q.o[i]) : q.p?.map(p => p.a) || q.a);
  if (same.has(k)) assert.equal(a, same.get(k), 'same question, two answers: ' + q.id); same.set(k, a);
}
let ess;   // when the main ESS program has changed, the ESS questions already collected stay as they are until the new ones are reviewed
try { ess = social(REVIEW, path.join(REVIEW, '../../../ESSGrade6_Final'), path.dirname(OUT)); }
catch (e) { if (!/collect it again/.test(e.message)) throw e; console.warn('ESS NOT UPDATED: ' + e.message.split('\n')[0]); const w = {}; w.window = w; vm.runInNewContext(fs.readFileSync(path.join(OUT, 'ess.js'), 'utf8'), w); ess = { ...w.BANK.ess, report: [] }; }
const english = language(path.join(REVIEW, '../../../English-G6'));
const sci = science(path.join(REVIEW, '../../../science-grade-6'), path.dirname(OUT));
const german = deutsch(path.join(REVIEW, '../../../German grade 6 stories/PB3 und das Gemüse'), path.dirname(OUT));
fs.writeFileSync(path.join(OUT, 'german.js'), `(window.BANK=window.BANK||{}).german=${JSON.stringify({ secs: german.secs, qs: german.qs })};\n`);
fs.writeFileSync(path.join(OUT, 'science.js'), `(window.BANK=window.BANK||{}).science=${JSON.stringify({ secs: sci.secs, qs: sci.qs })};\n`);
fs.writeFileSync(path.join(OUT, 'english.js'), `(window.BANK=window.BANK||{}).english=${JSON.stringify({ secs: english.secs, qs: english.qs })};\n`);
fs.writeFileSync(path.join(OUT, 'ess.js'), `(window.BANK=window.BANK||{}).ess=${JSON.stringify({ secs: ess.secs, qs: ess.qs })};\n`);
fs.writeFileSync(path.join(OUT, 'math.js'), `(window.BANK=window.BANK||{}).math=${JSON.stringify({ secs, qs })};\n`);
fs.writeFileSync(path.join(OUT, 'totals.js'), `window.TOTALS=${JSON.stringify({ english: english.qs.length, math: qs.length, science: sci.qs.length, german: german.qs.length, ess: ess.qs.length })};\n`);
console.table(german.report);
console.table(sci.report);
console.table(english.report); console.log('English total', english.qs.length);
console.table(ess.report); console.log('ESS total', ess.qs.length);
console.table(report); console.log('Math total', qs.length, '· same text and answer twice:', qs.length - same.size);
