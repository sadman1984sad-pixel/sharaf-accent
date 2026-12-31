import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const [base, extra, index, sw, css] = await Promise.all([
  readFile(new URL('../audio-reading-lab.js', import.meta.url), 'utf8'),
  readFile(new URL('../audio-reading-expansion-104.js', import.meta.url), 'utf8'),
  readFile(new URL('../index.html', import.meta.url), 'utf8'),
  readFile(new URL('../sw.js', import.meta.url), 'utf8'),
  readFile(new URL('../audio-reading-lab.css', import.meta.url), 'utf8')
]);
const document = { getElementById: () => null, addEventListener: () => {}, querySelectorAll: () => [] };
const sandbox = { window: {}, document, console };
vm.runInNewContext(base, sandbox);
vm.runInNewContext(extra, sandbox);
const lessons = sandbox.window.SharafAudioReadingLessons;
assert.equal(lessons.length, 20, 'reading and audio lab should contain 18 lessons');
const requiredGroups = ['الوعي السمعي','الحروف والأصوات','العربية','الإنجليزية','الفرنسية','التركية','الألمانية','مخارج الأصوات والنطق','المقاطع وبناء الكلمة','تركيب الكلمة والصرف','التنغيم والوقف والتركيب الصوتي','الكلمات غير المنتظمة والقراءة البصرية','خطة القراءة للكبار','خطة القراءة للأطفال'];
for (const group of requiredGroups) assert.ok(lessons.some(x => x.group === group), 'missing learning group: '+group);
for (const item of lessons) {
  for (const lang of ['ar','en','fr','tr','de']) {
    assert.ok(item.title[lang], item.id+' missing title '+lang);
    assert.ok(item.explain[lang]?.length > 40, item.id+' missing explanation '+lang);
  }
  assert.ok(item.examples.length >= 3, item.id+' needs practice examples');
}
assert.ok(index.includes('data-nav="audio-reading"'), 'home navigation for reading lab missing');
assert.ok(index.includes('id="view-audio-reading"'), 'reading lab view missing');
assert.ok(index.includes('src="audio-reading-lab.js"') && index.includes('src="audio-reading-expansion-104.js"'), 'reading lab scripts are not loaded');
assert.ok(sw.includes('./audio-reading-lab.js') && sw.includes('./audio-reading-expansion-104.js') && sw.includes('./audio-reading-lab.css'), 'reading lab files missing from offline cache');
assert.ok(css.includes('.arl-layout') && css.includes('@media'), 'responsive reading lab styles missing');
console.log('Audio reading lab tests passed:', lessons.length, 'lessons across five languages');
