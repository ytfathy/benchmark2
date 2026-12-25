// English: the exam topics of the Quarter 2 benchmark, read from the live program English-G6 (the collected Grade 6 bank is older than it).
// Still missing in the program on 25 Dec 2026: vocabulary of "Jason and the Golden Fleece", grammar 3.1 (verbs and verb phrases) and spelling of final /iz/, /iv/, /ij/.
import fs from 'fs'; import path from 'path'; import vm from 'vm'; import crypto from 'crypto'; import assert from 'assert/strict'; import fresh from './english-new.mjs'; import unseen from './english-unseen.mjs';
const STORIES = [['tv', 'Module 3: The Boy Who Invented TV'], ['print3d', 'Module 3: 3D Printing'], ['wanderer', 'Module 4: The Wanderer']];
const SKILLS = [   // group, name shown, list and id in the program, only these tags
  ['Reading Skills', 'Text structure', 'READSKILLS', 'rt1'],
  ['Reading Skills', 'Text and graphic features', 'READSKILLS', 'rp1', ['features']],
  ['Reading Skills', 'Elements of drama', 'READSKILLS', 'rd1'],
  ['Reading Skills', 'Central idea (with unseen passages)', 'READSKILLS', 'rc1'],
  ['Reading Skills', 'Figurative language', 'READSKILLS', 'rf1'],
  ['Reading Skills', 'Figurative language: interpret figures of speech', 'READSKILLS', 'f3'],
  ['Grammar', '2.1 Common and proper nouns', 'GRAMMAR', 'hh1'],
  ['Grammar', '2.1 Proper nouns: capital letters', 'GRAMMAR', 'tt1'],
  ['Grammar', '2.2 Singular and plural nouns', 'GRAMMAR', 'n22'],
  ['Grammar', '2.3 Subject and object pronouns', 'GRAMMAR', 'p23'],
  ['Grammar', '2.3 Subject and object pronouns: “I” and “me”', 'GRAMMAR', 'jj2'],
  ['Grammar', '2.3 Appositives', 'GRAMMAR', 'g213'],
  ['Grammar', '2.4 Possessive pronouns and adjectives', 'GRAMMAR', 'p24'],
  ['Grammar', '2.5 Demonstrative and indefinite pronouns', 'GRAMMAR', 'p25'],
  ['Writing', 'Opinion essay', 'WRITING', 'w3'],
  ['Spelling', '3.1 Easily confused words', 'SPELLING', 'sp3'],
];
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const rich = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>');
const hash = s => crypto.createHash('md5').update(s).digest('hex');
// Fixed shuffle: many sources write the right option first, and a rebuild must not change the order.
const mc = (q, c, opts, right, x) => { const o = opts.map((v, i) => [hash(`${q}|${c}|${i}|${v}`), v]).sort((a, b) => a[0] < b[0] ? -1 : 1).map(v => rich(v[1])); return { t: 'mc', q: rich(q), c: rich(c) || undefined, o, a: [o.indexOf(rich(opts[right]))], x: rich(x) }; };
const pickN = (list, n, seed) => list.map(v => [hash(seed + '|' + v), v]).sort((a, b) => a[0] < b[0] ? -1 : 1).slice(0, n).map(v => v[1]);

/* Some questions are about a text that the program shows on the lesson page: show it with the question here. */
function essayText(lesson) {
  const slide = t => { const s = lesson.learn.slides.find(s => s.t.startsWith(t)); assert(s, 'essay slide: ' + t); return s; }, list = t => slide(t).rules.join('\n'), rows = t => slide(t).table.rows.map(r => `**${r[0]}:** ${r[1]}`).join('\n');
  const sports = '**The Importance of Playing Sports**\n' + slide('Sample essay').paras.map(p => p[1]).join('\n');
  const jason = `**Jason’s notes**\n${list('Jason’s brainstorming notes')}\n**What each paragraph of Jason’s essay does**\n${rows('Student model')}`;
  return q => /sample essay/.test(q.q) || q.tag === 'essay' ? sports : /Jason’s outline/.test(q.q) ? '**Jason’s outline**\n' + rows('Final outline') : q.tag === 'washing' ? jason
    : /conferencing checklist/.test(q.q) ? list('Conferencing') : /proofreading checklist/.test(q.q) ? list('Peer proofreading') : q.s || '';
}

export default program => {
  const w = {}; w.window = w; vm.createContext(w);
  for (const [, f] of fs.readFileSync(path.join(program, 'index.html'), 'utf8').matchAll(/<script[^>]+src="([^":?]+\.js)/g)) if (!['app.js', 'tests.js', 'drafts.js'].includes(f)) vm.runInContext(fs.readFileSync(path.join(program, f), 'utf8'), w, { filename: f });
  const secs = [], qs = [], seen = new Set(), report = [];
  const section = (g, n, list) => { const s = secs.push({ g, n }) - 1; let same = 0;
    for (const q of list) { const key = JSON.stringify([q.t, q.q, q.c, q.o && [...q.o].sort(), q.p]); if (seen.has(key)) { same++; continue; } seen.add(key); qs.push({ id: 'ENG-' + hash(key).slice(0, 10), s, ...q }); }
    report.push({ group: g, topic: n, total: list.length - same, repeated: same }); };

  section('Reading Comprehension', 'Unseen passages', unseen(mc, rich));
  for (const [id, name] of STORIES) {
    const L = w.LESSONS.find(l => l.id === id), all = !!L.vocabOnly, V = L.vocab, words = new Set(V.map(v => v.w.toLowerCase())), out = []; assert(L && V.length, id);
    for (let i = 0; i < V.length; i += 4) { let g = V.slice(i, i + 4); if (g.length < 3) g = [...g, ...V.slice(0, 4 - g.length)]; out.push({ t: 'match', q: 'Match each word with its meaning.', p: g.map(v => [rich(v.w), rich(v.simple)]) }); }
    for (const v of V) out.push(mc(`Which word means: “${v.simple}”?`, '', [v.w, ...pickN(V.filter(y => y !== v).map(y => y.w), 3, v.w)], 0, `${v.w}: ${v.d}`));
    for (const m of L.mcq) if (all || m[5] === 'vocab') out.push(mc(m[0], '', [...m[1]], m[2], m[3]));
    for (const t of L.tf) if (all || t.includes('vocab')) out.push({ t: 'mc', q: rich(t[0]), o: ['True', 'False'], a: [t[1] ? 0 : 1], x: rich(t[2]) });
    for (const f of L.fill) if (all || f[2].some(a => words.has(a.toLowerCase()))) out.push({ t: 'in', q: 'Fill in the blank.', p: [{ pre: rich(f[0]), post: rich(f[1]), k: 'text', a: [...f[2]] }] });
    if (all) for (const s of L.short) out.push({ t: 'short', q: rich(s[0]), m: rich(s[1]) });
    section('Vocabulary', name, out);
  }
  const { drama, structure } = fresh(mc);
  for (const [g, n, list, id, tags] of SKILLS) { const G = w[list].find(x => x.id === id); assert(G, id + ' is not in the program');
    const text = id === 'w3' ? essayText(G) : q => q.s || '';
    const convert = q => { if (q.t !== 'spell') return mc(q.q, text(q), [...q.o], q.a, q.ex);
      const [pre, post = ''] = q.s.split(/_{3,}/); return { t: 'in', q: rich(q.q), say: `${q.say}. ${q.s.replace(/_{3,}/, q.say)}`, p: [{ pre: rich(pre), post: rich(post), k: 'text', a: [q.o[q.a]] }], x: rich(q.ex) }; };
    section(g, n, G.qs.filter(q => !tags || tags.includes(q.tag)).map(convert).concat({ rt1: structure, rd1: drama }[id] || [])); }

  assert.equal(new Set(qs.map(q => q.id)).size, qs.length, 'repeated id');
  for (const q of qs) { assert(q.q, q.id);
    if (q.t === 'mc') assert(q.o.length > 1 && q.a[0] in q.o && new Set(q.o).size === q.o.length, q.id + ' ' + q.q);
    if (q.t === 'in') assert(q.p[0].a.every(Boolean), q.id); if (q.t === 'short') assert(q.m, q.id); }
  return { secs, qs, report };
};
