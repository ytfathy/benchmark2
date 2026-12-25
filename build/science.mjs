// Science: every question of Quarter 2, lessons 1-3 (Unit 4), read from the main program (science-grade-6). The unit review (lesson 4) was not asked for.
import fs from 'fs'; import path from 'path'; import vm from 'vm'; import assert from 'assert/strict'; import { stripTypeScriptTypes } from 'module';
const LESSONS = ['lesson1', 'lesson2', 'lesson3'];
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])).trim().replace(/\n/g, '<br>');

export default (program, out) => {
  const code = ['q2BookQuestions', 'nowTestYourselfData'].map(f => stripTypeScriptTypes(fs.readFileSync(path.join(program, `src/data/${f}.ts`), 'utf8')).replace(/^\s*import .*$/gm, '').replace(/^export /gm, '')).join('\n');
  const { bank, titles } = vm.runInNewContext(`(()=>{${code}\nreturn { bank: QUARTER2_NOW_TEST_QUESTIONS, titles: QUARTER2_LESSON_FILTERS }})()`);
  const secs = [], qs = [], report = []; fs.mkdirSync(path.join(out, 'img/science'), { recursive: true });
  for (const key of LESSONS) {
    const list = bank.filter(q => q.lessonKey === key), n = esc(titles.find(t => t.key === key).title), s = secs.push({ g: 'Quarter 2 · Unit 4', n }) - 1; assert(list.length, key + ' has no questions');
    for (const q of list) {
      let img; if (q.imageSrc) { img = 'img/science/' + path.basename(q.imageSrc); fs.copyFileSync(path.join(program, 'public', q.imageSrc), path.join(out, img)); }
      const o = q.options.map(esc), a = [...q.correctIndices]; assert(o.length > 1 && a.length && a.every(i => i in o) && new Set(o).size === o.length, q.id);
      qs.push({ id: q.id, s, t: 'mc', q: esc(q.questionText), img, alt: img && esc(q.imageAlt), o, a, x: esc(q.explanation) });
    }
    report.push({ lesson: n, pictures: list.filter(q => q.imageSrc).length, total: list.length });
  }
  assert.equal(new Set(qs.map(q => q.id)).size, qs.length, 'repeated id');
  return { secs, qs, report };
};
