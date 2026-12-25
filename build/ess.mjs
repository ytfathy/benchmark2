// English Social Studies: exam lessons 7-11. The quiz questions come from the collected Grade 6 bank and are compared with the
// program itself; the written questions and the two maps come from the program's lesson pages.
import fs from 'fs'; import path from 'path'; import vm from 'vm'; import assert from 'assert/strict'; import week5, { MODEL } from './ess-week5.mjs';
const LESSONS = [   // id in ESSGrade6_Final, name in the bank, name shown here
  ['l7', 'Lesson 7: Large Forces at Work'], ['jp', 'Lesson 7B: The Justinian Plague', 'Lesson 7: The Justinian Plague'], ['l8', 'Lesson 8: Charlemagne'],
  ['l9', 'Lesson 9: New Waves of Invaders'], ['l10', 'Lesson 10: The Vikings'], ['l11', 'Lesson 11: Explorers & Traders – Viking Vessels'],
];
const MAPS = { jp: ['byzmap.jpg', 'Map of the Byzantine Empire in 550 CE and the lands around it'], l9: ['vtrademap.jpg', 'Map of Viking lands, trade routes and trade products, 800–1000 CE'] };
const WRITTEN = /^(W3 CW: Short Answer|Vocabulary Homework: Written|Short Answer\/Essay)/;
const OURS = /^(W5 |W6 |Poster: Leif Eriksson)/;   // copied into the program from ess-week5.mjs, so they are already here
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const plain = s => s.replace(/<[^>]+>|\*\*/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"');

export default (reviewData, program, outDir) => {
  const load = file => { const w = {}; w.window = w; vm.runInNewContext(fs.readFileSync(file, 'utf8') + ';typeof Q2 === "undefined" || (window.Q2 = Q2)', w); return w; };
  const bank = load(path.join(reviewData, 'ess.js')).BANK.ess, live = load(path.join(program, 'q2data.js')).Q2.lessons;
  const secs = [], qs = [], report = [];
  fs.mkdirSync(path.join(outDir, 'img/ess'), { recursive: true });
  for (const [id, name, shown = name] of LESSONS) {
    const from = bank.secs.findIndex(s => plain(s.n) === name); assert(from >= 0, name + ' is not in the bank');
    const s = secs.push({ g: 'Lessons 7–11', n: esc(shown) }) - 1, quiz = bank.qs.filter(q => q.s === from);
    // The bank must hold exactly what the program holds now, with the same right answers.
    const pair = (q, a) => plain(q) + ' => ' + plain(a);
    assert.equal(quiz.map(q => pair(q.q, q.o[q.a[0]])).sort().join('\n'), Array.from(live[id].quiz).filter(q => !OURS.test(q[0])).map(q => pair(q[1], q[2])).sort().join('\n'), name + ': the program changed, collect it again');
    const map = MAPS[id]; let maps = 0; if (map) fs.copyFileSync(path.join(program, 'q2img', map[0]), path.join(outDir, 'img/ess', map[0]));
    for (const q of quiz) { const onMap = map && /\bmap\b/i.test(q.q); if (onMap) maps++;
      qs.push({ ...q, s, ...(onMap ? { vis: `<img src="img/ess/${map[0]}" alt="${map[1]}" style="max-height:none">` } : {}) }); }
    const written = live[id].infographic.filter(b => WRITTEN.test(b.title || '')).flatMap(b => b.cards.map(c => [c.title.replace(/^\d+\. /, ''), c.text]));
    if (id === 'l8') { const c = live.l8.infographic.find(b => /^Classwork Keynote/.test(b.title || '')).cards;
      written.push([c[0].text.replace('Individually create a keynote: explain', 'Explain'), c.slice(1).map(x => x.title + ': ' + x.text).join('\n')]); }
    written.forEach(([q, m], i) => qs.push({ id: `ESS-${id}-W${i + 1}`, s, t: 'short', q: esc(q), m: esc(MODEL[q] || m).replace(/\n/g, '<br><br>') }));
    const extra = week5[id] || []; qs.push(...extra.map(q => ({ s, ...q })));
    report.push({ lesson: shown, quiz: quiz.length, withMap: maps, written: written.length, schoolFiles: extra.length, total: quiz.length + written.length + extra.length });
  }
  for (const [q, m] of Object.entries(MODEL)) assert(qs.some(x => x.q === q && x.m === m), 'model answer not used: ' + q);
  assert.equal(report.reduce((n, r) => n + r.written, 0), 12, 'written questions');
  assert.equal(new Set(qs.map(q => q.id)).size, qs.length, 'repeated id');
  for (const q of qs) if (q.t === 'mc') assert(q.a.length && q.a.every(i => i in q.o) && new Set(q.o).size === q.o.length, q.id);
  return { secs, qs, report };
};
