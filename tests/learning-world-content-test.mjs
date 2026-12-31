import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const [knowledge, tales, taleExpansion, index, sw, css] = await Promise.all([
  readFile(new URL('../knowledge-world.js', import.meta.url), 'utf8'),
  readFile(new URL('../global-tales.js', import.meta.url), 'utf8'),
  readFile(new URL('../global-tales-expansion-104.js', import.meta.url), 'utf8'),
  readFile(new URL('../index.html', import.meta.url), 'utf8'),
  readFile(new URL('../sw.js', import.meta.url), 'utf8'),
  readFile(new URL('../knowledge-world.css', import.meta.url), 'utf8')
]);
const sandbox = { window: {}, document: { getElementById:()=>null, addEventListener:()=>{}, querySelectorAll:()=>[] }, console };
vm.runInNewContext(knowledge, sandbox);
vm.runInNewContext(tales, sandbox);
vm.runInNewContext(taleExpansion, sandbox);
const discovery = sandbox.window.SharafKnowledgeWorld;
const globalTales = sandbox.window.SharafGlobalTales;
assert.equal(discovery.length, 6, 'Discovery World should contain six learning journeys');
assert.equal(globalTales.length, 8, 'Global Tales should contain eight original and expanded tales');
for (const unit of discovery) {
  assert.ok(unit.scenes.length >= 3, unit.id+' needs at least three scenes');
  for (const scene of unit.scenes) for (const lang of ['ar','en','fr','tr','de']) {
    assert.ok(scene.text[lang]?.length > 70, unit.id+' missing '+lang+' scene text');
  }
}
for (const tale of globalTales) {
  assert.ok(tale.scenes.length >= 3, tale.id+' needs at least three chapters');
  for (const scene of tale.scenes) for (const lang of ['ar','en','fr','tr','de']) {
    assert.ok(scene.text[lang]?.length > 70, tale.id+' missing '+lang+' chapter text');
  }
}
assert.ok(knowledge.includes('Hymne à la Vie') && knowledge.includes('zHtuCqE9nt8'), 'Life Arabic/French opening themes missing');
assert.ok(knowledge.includes('cQUf7xma46o') && knowledge.includes('This Life is Life'), 'Life foreign theme and Arabic meaning missing');
assert.ok(tales.includes('في قصص الشعوب') && tales.includes('k2qjp_ZtFFc'), 'Global Tales Arabic theme missing');
assert.ok(tales.includes('Tales of Magic') && tales.includes('Watashi o Yobu no wa Dare'), 'Global Tales Japanese/English themes missing');
assert.ok(tales.includes('jvcmusic.co.jp'), 'Japanese original music source link missing');
assert.ok(index.includes('data-nav="knowledge-world"') && index.includes('data-nav="global-tales"'), 'new home navigation cards missing');
assert.ok(index.includes('id="view-knowledge-world"') && index.includes('id="view-global-tales"'), 'new content sections missing');
assert.ok(index.includes('src="knowledge-world.js"') && index.includes('src="global-tales.js"'), 'new scripts not loaded');
for (const file of ['./knowledge-world.js','./global-tales.js','./knowledge-world.css']) assert.ok(sw.includes(file), 'offline cache missing '+file);
assert.ok(css.includes('.lw-opening-song') && css.includes('@media'), 'responsive song and story styling missing');
console.log('Discovery World and Global Tales tests passed:', discovery.length, 'learning journeys;', globalTales.length, 'tales');
