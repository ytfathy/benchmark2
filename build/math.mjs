// Math: every Quarter 2 question of the main program (Math_Grade_6_Final), filed under its textbook lesson exactly as the program does (data/q2_lessons.js).
import fs from 'fs'; import path from 'path'; import vm from 'vm'; import crypto from 'crypto'; import assert from 'assert/strict';
const LESSONS = { m4: 5, m5: 5, m6: 3, m7: 3 };   // lessons of the exam in each module
const SIGNS = { '>': '&gt;', '<': '&lt;' };
export default program => {
  const read = f => fs.readFileSync(path.join(program, f), 'utf8'), w = {}; w.window = w; vm.createContext(w);
  const files = [...read('index.html').matchAll(/<script[^>]+src="(data\/[^":?]+\.js)/g)].map(m => m[1]).filter(f => /window\.(Q_\w+|Q2_LESSONS)\s*=/.test(read(f)));
  for (const f of ['js/core.js', ...files]) vm.runInContext(read(f), w, { filename: f });
  const all = Object.keys(w).filter(k => k.startsWith('Q_')).flatMap(k => w[k]), out = [], seen = new Set();
  const num = p => ({ pre: p.pre, post: p.post, lab: p.lab, k: 'num', a: p.a, show: p.show, dec: p.dec ? 1 : undefined, f: p.f ? 1 : undefined });
  for (const [m, count] of Object.entries(LESSONS)) {
    const book = w.Q2_LESSONS[m], mine = all.filter(q => q.l === m), skill = q => +q.sk.match(/^M\d\.(\d+) /)[1]; let filed = 0;
    assert.equal(book.length, count, `${m}: the program has other lessons now`);
    book.forEach(([name, skills], i) => { const qs = [];
      for (const k of skills) for (const q of mine.filter(q => skill(q) === k)) { filed++;
        const c = { q: q.p, vis: q.vis ? q.vis() : q.visHTML || '', h: q.hint, x: '<ol>' + q.ex.map(e => `<li>${e}</li>`).join('') + '</ol>' };
        if (q.t === 'input') Object.assign(c, { t: 'in', p: q.parts.map(num) });
        else if (q.t === 'choice') Object.assign(c, { t: 'mc', o: q.opts.map(o => o.h), a: [q.opts.findIndex(o => o.v === q.a)] });
        else if (q.t === 'sign') { const s = q.signs || ['>', '<', '=']; Object.assign(c, { t: 'mc', vis: `${c.vis}<div class="signbox">${q.L}<i>?</i>${q.R}</div>`, o: s.map(x => SIGNS[x] || x), a: [s.indexOf(q.a)] }); }
        else throw new Error('math type ' + q.t);
        // The same id as in the first version of this program, so saved answers stay.
        const key = JSON.stringify([c.t, c.q, undefined, undefined, c.vis, undefined, c.o && [...c.o].sort(), c.o && c.a.map(i => c.o[i]).sort(), c.p, undefined, undefined]);
        if (seen.has(key)) continue; seen.add(key); if (!c.vis) delete c.vis;
        qs.push({ id: crypto.createHash('md5').update('|' + key).digest('hex').slice(0, 10), ...c }); }
      assert(qs.length, `${m} lesson ${i + 1} has no questions`);
      out.push({ g: `Module ${m[1]}`, n: `Lesson ${i + 1} ${name}`, qs }); });
    assert.equal(filed, mine.length, `${m}: a question is not in any lesson`);
  }
  return out;
};
