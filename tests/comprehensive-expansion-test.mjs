import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import vm from 'node:vm';
const [base,extra,storyBase,storyExtra]=await Promise.all([
 readFile('curriculum-expanded.js','utf8'),readFile('curriculum-080.js','utf8'),
 readFile('story-world-curriculum.js','utf8'),readFile('story-world-expansion-080.js','utf8')
]);
const a={window:{}};vm.runInNewContext(base,a);vm.runInNewContext(extra,a);const c=a.window.SharafExpandedCurriculum;
assert.equal(c.version,'0.8.0');assert.ok(c.vocabulary.length>=50);assert.ok(c.translationExamples.length>=8);
for(const x of c.translationExamples){for(const l of ['en','fr','tr','de'])assert.ok(x.translations[l]&&x.steps[l]?.length&&x.alternatives[l]?.length);assert.ok(x.tokens.length>=3);}
for(const k of ['cafe','restaurant','street','clinic','market','hotel','airport']){const x=c.dialogueExtensions[k];assert.ok(x.lines.length>=15,k);for(const row of x.lines){assert.equal(row.length,6);for(const v of row.slice(1))assert.ok(v.length>8);}assert.ok(x.roleplay.length>=7&&x.questions.length>=6);}
for(const k of ['en','fr','tr','de','ar'])assert.ok(c.grammar[k].length>=14,k);
const b={window:{}};vm.runInNewContext(storyBase,b);vm.runInNewContext(storyExtra,b);const d=b.window.SharafStoryWorldCurriculum;
assert.equal(d.version,'0.8.0');assert.ok(d.verbs.length>=13&&d.phrasal.length>=13&&d.stories.length>=8&&d.idioms.length>=15&&d.pronunciation.length>=9&&d.regions.length>=8);
for(const s of d.stories)for(const scene of s.scenes){for(const l of d.languages)assert.ok(scene.text[l]?.length>15);if(scene.items)assert.ok(scene.items.length>=2);}
for(const q of d.questions){assert.ok(q.options.includes(q.answer));for(const l of d.languages)assert.ok(q.q[l]&&q.why[l]);}
console.log('0.8.0 expansion data integrity passed',JSON.stringify({vocabulary:c.vocabulary.length,translations:c.translationExamples.length,dialogues:Object.fromEntries(Object.entries(c.dialogueExtensions).map(([k,v])=>[k,v.lines.length])),grammar:Object.fromEntries(Object.entries(c.grammar).map(([k,v])=>[k,v.length])),verbs:d.verbs.length,phrasal:d.phrasal.length,stories:d.stories.length,idioms:d.idioms.length,pronunciation:d.pronunciation.length,regions:d.regions.length}));
