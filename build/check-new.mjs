// Solves every new question again from the text the student reads, without using build/new.mjs. Run: node build/check-new.mjs
import fs from 'fs'; import vm from 'vm'; import assert from 'assert/strict';
const w = {}; w.window = w; vm.runInNewContext(fs.readFileSync(new URL('../Before Day of Exam/data/math.js', import.meta.url), 'utf8'), w);
const text = s => String(s || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(), N = s => (text(s).match(/\d+(\.\d+)?/g) || []).map(Number), near = (a, b) => Math.abs(a - b) < 1e-9;
const calc = s => { assert(/^[\d\s()+*/.-]+$/.test(s = s.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-'))); return vm.runInNewContext(s); };
const pts = v => [...v.match(/aria-label="Graph[^"]*"/)[0].matchAll(/\((\d+), (\d+)\)/g)].map(m => [+m[1], +m[2]]);
const cells = v => [...v.matchAll(/<table[\s\S]*?<\/table>/g)].map(t => [...t[0].matchAll(/<tr>(<td>[\s\S]*?)<\/tr>/g)].map(r => N(r[1])));
const solve = {
  WAYS(q) { const [, x, y] = q.q.match(/has \d+ (.+?) and \d+ (.+?)\. Write/), [a, b] = N(q.q), [, s, t] = q.q.match(/ratio of (.+?) to (.+?) in three/), v = { [x]: a, [y]: b, 'the total': a + b }; return q.p.every((p, i) => p.a === v[i % 2 ? t : s]); },
  KIND(q) { const [, x, y] = q.q.match(/has \d+ (.+?) and \d+ (.+?), and/), [a, b] = N(q.q), say = q.q.match(/“(.+?)”/)[1]; const whole = /the total/.test(say) || say.endsWith(':' + (a + b)); assert(whole || say === `${y} to ${x}` || say === `${b}:${a}`); return q.a[0] === +whole; },
  PLOT(q) { const [a, b, x] = N(q.q), hit = q.svg.match(new RegExp(`data-v="${q.a[0]}"[^>]*aria-label="\\((\\d+), (\\d+)\\)"`)); return +hit[1] === x && near(+hit[2], x * b / a); },
  READ(q) { const P = pts(q.vis), r = P[1][1] / P[1][0]; assert(P.slice(1).every(([x, y]) => near(y / x, r))); const n = N(q.q)[0]; return near(q.p[0].a, /go with/.test(q.q) ? n / r : n * r); },
  DNL(q) { const m = q.q.match(/shows (\d+) (.+?) for every (\d+) (.+?)\. How many (.+?) line up with (\d+)/), [, a, top, b, , to, g] = m; return near(q.p[0].a, to === top ? g * a / b : g * b / a); },
  TABS(q) { const [A, B] = cells(q.vis).map(t => { const r = t[0][1] / t[0][0]; assert(t.every(c => near(c[1] / c[0], r))); return r; }); return q.a[0] === (near(A, B) ? 2 : A > B ? 0 : 1); },
  PRICE(q) { const [n, p, m = 1] = N(q.q.replace('price of 1', '')); return near(+(p / n * m).toFixed(6), q.p[0].a) && q.p[0].show === q.p[0].a.toFixed(2); },
  DEAL(q) { const u = cells(q.vis)[0].map(([n, p]) => p / n), low = Math.min(...u); return u.filter(x => near(x, low)).length === 1 && near(u[q.a[0]], low); },
  WAY(q) { const n = N(q.q), right = /cost/.test(q.q) ? n[1] / n[0] * n[2] : /in all/.test(q.q) ? n[2] * n[0] / (n[0] + n[1]) : n[2] * n[0] / n[1]; return q.o.every((o, i) => near(calc(o), right) === (i === q.a[0])); },
  ERR(q) { const [a, b, c, d] = N(q.q), k = near(a * d, b * c) ? 3 : near(a * c, b * d) ? 2 : (c === a) !== (d === b) ? 1 : c - a === d - b ? 0 : -1; return k === q.a[0]; },
};
const seen = {}, bad = [];
for (const q of w.BANK.math.qs) { const m = q.id.match(/^N-(\w+)-/); if (!m) continue; seen[m[1]] = (seen[m[1]] || 0) + 1; if (!solve[m[1]](q)) bad.push(q.id + ' ' + text(q.q)); }
console.log(seen); assert.deepEqual(bad, []); assert(Object.keys(solve).every(k => seen[k] === 20)); console.log('All 200 answers agree.');
