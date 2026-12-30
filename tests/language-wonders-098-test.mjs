import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const source=fs.readFileSync(new URL('../language-wonders-098.js',import.meta.url),'utf8');
const document={getElementById(){return null;},addEventListener(){}};
const window={};
vm.runInNewContext(source,{window,document,console,Set,Array,String,Number,Math,JSON,RegExp});
const museum=window.SharafLanguageWonders;
assert.ok(museum,'language wonders API should be exposed');
assert.ok(museum.count>=60,'museum should have a substantial first collection');
const langs=new Set(museum.data.map(x=>x.lang));
for(const l of ['en','ar','fr','de','tr','world'])assert.ok(langs.has(l),'missing language collection '+l);
for(const x of museum.data){
  for(const key of ['lang','cat','title','fact','ex','note','kind'])assert.ok(typeof x[key]==='string'&&x[key].length>0,'missing '+key+' in '+x.title);
  assert.ok(['en','ar','fr','de','tr','world'].includes(x.lang),'unknown language in '+x.title);
  if(x.url)assert.ok(/^https:\/\//.test(x.url),'source URL must be secure for '+x.title);
}
for(const term of ['Buffalo buffalo','The quick brown fox','Rhythm','أَنُلْزِمُكُمُوهَا','h aspiré','Gift','انسجام الحركات'])assert.ok(source.includes(term),'missing expected wonder: '+term);
assert.ok(source.includes('ا د ذ ر ز و'),'Arabic non-joining letter fact missing');
assert.ok(source.includes('pneumonoultramicroscopicsilicovolcanoconiosis'),'long English word entry missing');
console.log('Language Wonders passed:',museum.count,'entries across',langs.size,'collections.');
