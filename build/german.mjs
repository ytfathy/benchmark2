// German: the topics of Ms Hadeer's two quiz notices, read from the main program (German grade 6 stories / PB3 und das Gemüse).
// können, wollen and müssen are in both notices. Their questions are split, so nothing is asked twice:
// "Quiz 1" gets the Grammatik lessons, "German Quiz" gets the Arbeitsheft exercises and everything with möchten.
import fs from 'fs'; import path from 'path'; import vm from 'vm'; import crypto from 'crypto'; import assert from 'assert/strict';
const rank = (seed, v) => crypto.createHash('md5').update(seed + '|' + v).digest('hex');
const mix = (a, seed) => a.map(v => [rank(seed, v), v]).sort((x, y) => x[0] < y[0] ? -1 : 1).map(x => x[1]);
const first = (seed, opts) => { const o = mix(opts, seed); return { t: 'mc', o, a: [o.indexOf(opts[0])] }; };   // the program writes the right option first
const MODAL = /\b(kann|könn|könnt|will|woll|muss|müss|möcht)/i;
// Mistakes in the program's questions that would confuse a student: [text in the program, text here]
const FIX = [
  ['Er ___ Skikurs besuchen.', 'Er ___ einen Skikurs besuchen.'],
  ['Meine Schwester will Deutschkurs besuchen.', 'Meine Schwester will einen Deutschkurs besuchen.'],
  ['sie ___ (können)', 'sie (Plural) ___ (können)'],   // „sie kann“ (she) was also right
  ['sie ___ (wollen)', 'sie (Plural) ___ (wollen)'],
];
const STORY_WORDS = 'dorf sonne regenbogen kiste obst gemuese zitrone karotte kartoffel orange_f zwiebel banane trauben birne tomate wassermelone kaufen sehen gehen helfen interessant'.split(' ');   // words printed on pages 8-10

export default (program, out) => {
  const read = f => fs.readFileSync(path.join(program, f), 'utf8').replace(/\r\n/g, '\n'), html = read('index.html');
  const w = {}; w.window = w; vm.runInNewContext(read('books/a2-1/content.js'), w);
  const L = w.BOOK.lessons.find(l => l.id === 'm4l1'), sec = id => { const s = L.practice.find(s => s.id === id); assert(s, 'no exercise ' + id); return s.qs.map(q => ({ ...q, x: q.x || s.x })); };
  const GL = vm.runInNewContext(html.match(/const GL=(\[[\s\S]*?\n[^\n]*\}\]);\n/)[1]);
  const graw = html.match(/const GRAW=`([\s\S]*?)`;/)[1].split('\n').map(l => { const [id, t, p, ...o] = l.split('|'); return { id, t, p, o }; });
  const words = html.match(/const RAW=`([\s\S]*?)`;/)[1].split('\n').map(l => { const [id, cat, de, en, , , , grp] = l.split('|'); return { id, cat, de, en, grp: grp || id }; });

  const secs = [], qs = [], seen = new Set(), used = new Set(), report = [];
  const fix = s => { const f = FIX.find(f => f[0] === s); if (f) used.add(f); return f ? f[1] : s; };
  const img = (from, name) => { fs.mkdirSync(path.join(out, 'img/german'), { recursive: true }); fs.copyFileSync(path.join(program, from), path.join(out, 'img/german', name)); return 'img/german/' + name; };
  const lesson = (g, n, list) => { const s = secs.push({ g, n }) - 1, from = qs.length;
    for (const q of list) { const key = JSON.stringify([q.t, q.q, q.c, q.img, q.w, q.o && [...q.o].sort()]); if (seen.has(key)) continue; seen.add(key);
      if (q.t === 'mc') assert(q.o.length > 1 && q.a.length === 1 && q.a[0] in q.o && new Set(q.o).size === q.o.length, key);
      qs.push({ id: 'de' + rank('', key).slice(0, 10), s, ...q }); }
    assert(qs.length > from, n + ' is empty'); report.push({ notice: g, lesson: n, total: qs.length - from }); };

  // an Arbeitsheft exercise
  const book = q => { const [c, ask] = q.q?.includes('<br><br>') ? q.q.split('<br><br>') : [undefined, fix(q.q?.trim())], more = { c, x: q.x, img: q.img && img(`books/a2-1/img/${q.img}.jpg`, q.img + '.jpg') };
    if (q.t === 'mc') return { q: ask, ...first(ask, q.o), ...more };
    if (q.t === 'tf') return { q: ask, t: 'mc', o: ['Richtig', 'Falsch'], a: [q.a ? 0 : 1], ...more };
    if (q.t === 'gap') return { q: ask, t: 'in', p: [{ k: 'text', a: q.a }], ...more };
    if (q.t === 'order') return { q: 'Ordne! · Put the words in the right order.', t: 'order', w: fix(q.w).split(' '), ...more };
    throw new Error('german type ' + q.t); };
  // a question of the story, grammar and reading lessons
  const line = ({ id, t, p, o }) => { const c = GL.find(l => l.id === id).txt; p = fix(p);
    if (t === 'O') return { q: 'Ordne! · Put the words in the right order.', t: 'order', w: p.split(' ') };
    if (t === 'R') return { q: p, c, t: 'mc', o: ['Richtig', 'Falsch'], a: [o[0] === 'R' ? 0 : 1], x: o[1] };
    return { q: t === 'B' ? `Bilde Sätze! · Choose the correct sentence.<br>${p}` : p, c, ...first(p, o) }; };
  const lines = (...ids) => graw.filter(q => ids.includes(q.id)), moechten = q => /möcht/i.test(q.p + q.o[0]);
  const other = (list, x, n, k) => { const o = [x[k]], g = new Set([x.grp]); for (const y of mix(list.map(y => y.id), x.id).map(id => list.find(y => y.id === id))) if (o.length <= n && !g.has(y.grp) && !o.includes(y[k])) { o.push(y[k]); g.add(y.grp); } return o; };

  const satz = sec('p4b'), check = L.check, sport = L.learn.filter(s => s.type === 'vocab').flatMap(s => s.words.map(([de, en]) => ({ id: de, grp: de, de, en, list: s.h })));
  lesson('German Quiz', 'Modalverben: können, wollen, müssen, möchten', [
    ...sec('p5c').map(book), ...lines('konj', 'wahl').filter(q => moechten(q) && q.t === 'M').map(line),
    ...[check[0], ...sec('p5'), ...sec('p5b'), ...sec('p4a').slice(1), ...satz.filter(q => MODAL.test(q.w)), ...sec('p14').filter(q => MODAL.test(q.q + q.o[0]))].map(book)]);
  lesson('German Quiz', 'Verb brauchen + Akkusativ', [...sec('p6a'), check[1], ...sec('p6'), ...sec('p7a'), ...satz.filter(q => /^Brauchst/.test(q.w)), ...sec('p8')].map(book));
  lesson('German Quiz', 'Vocabulary: Words related to activities', [
    ...sec('p7c').map(book), ...sport.map(x => ({ q: `Was heißt „${x.en}“ auf Deutsch?`, ...first(x.id, other(sport.filter(y => y.list === x.list), x, 3, 'de')), x: `${x.de} = ${x.en}` })),
    ...[...sec('p3'), check[3], ...sec('p7b'), ...sec('p12b')].map(book), ...lines('r1').map(line)]);
  lesson('Quiz 1', 'Reading – Die Geschichte (the Story) „PB3 und das Gemüse“ – Pages 8–10', [
    ...lines('s1', 's2', 's3').map(line),
    ...STORY_WORDS.map(id => { const x = words.find(y => y.id === id); assert(x, 'no word ' + id); 
      if (!/^d(er|ie|as) /.test(x.de) || /^(das Obst|das Gemüse)$/.test(x.de)) return { q: `What does “${x.de}” mean in English?`, ...first(id, other(words.filter(y => y.cat === x.cat), x, 3, 'en')), x: `${x.de} = ${x.en}` };   // a picture alone would not be clear
      return { q: 'Which German word is this?', img: img(`img/${id}.jpg`, `w-${id}.jpg`), ...first(id, other(words.filter(y => y.cat === x.cat), x, 3, 'de')), x: `${x.de} = ${x.en}` }; })]);
  lesson('Quiz 1', 'Grammar – Modalverben: Können, wollen, and müssen', lines('konj', 'wahl', 'satz').filter(q => !moechten(q)).map(line));

  assert.equal(new Set(qs.map(q => q.id)).size, qs.length, 'repeated id'); assert.equal(used.size, FIX.length, 'a corrected question changed in the program: check FIX');
  return { secs, qs, report };
};
