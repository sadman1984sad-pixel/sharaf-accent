import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const source=fs.readFileSync(new URL('../reference-library-097.js',import.meta.url),'utf8');
const document={getElementById(){return null;},addEventListener(){},querySelectorAll(){return [];}};
const window={};
vm.runInNewContext(source,{window,document,console,Set,Map,Array,String,Number,Math,JSON,RegExp});
const library=window.SharafReferenceLibrary;
assert.ok(library,'reference library API should be exposed');
assert.ok(library.phrases.length>=12,'global phrase dictionary should contain useful starter phrases');
assert.ok(library.words.length>=12,'global word dictionary should contain useful starter words');
assert.ok(library.hacks.length>=80,'exercise skills should cover a broad set of exam patterns');
assert.ok(source.includes('bidi=s=>') && source.includes('<bdi dir="ltr" lang="en">'),'mixed Arabic/English content must isolate English runs');
assert.ok(source.includes('class="hack-formula"') && source.includes('class="hack-example"'),'formula and examples must receive independent direction styles');
for(const [index,skill] of library.hacks.entries()){
  assert.equal(skill.length,6,'skill '+index+' should include title, formula, examples, pitfall and solving hint');
  for(const field of skill) assert.ok(typeof field==='string' && field.length>0,'skill '+index+' has an empty field');
}
for(const group of ['modal','verb','tense','prep','pronoun','noun','question','clause','structure','time']){
  assert.ok(library.hacks.some(skill=>skill[0]===group),'missing skills group: '+group);
}
for(const term of ['can, could','because + subject','Present Simple','by = deadline','who = people']){
  assert.ok(source.includes(term),'expected key learning rule: '+term);
}
console.log('Reference Library passed:',library.phrases.length,'phrases,',library.words.length,'words,',library.hacks.length,'exercise skills.');
