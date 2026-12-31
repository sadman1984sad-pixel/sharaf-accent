import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const source=fs.readFileSync(new URL('../arabic-grammar-engine-100.js',import.meta.url),'utf8');
const sandbox={window:{},globalThis:{},document:undefined};
vm.runInNewContext(source,sandbox);
const engine=sandbox.window.SharafGrammarEngine;
assert.ok(engine,'engine exported');
const cases=[
 ['كتب الطالب الدرس','جملة فعلية', ['فعل','فاعل ظاهر محتمل','مفعول به محتمل']],
 ['إن الطالب مجتهد','جملة اسمية منسوخة بإن وأخواتها',['حرف ناسخ','اسم إن/أختها','خبر إن/أختها']],
 ['كان الجو جميلا','جملة اسمية منسوخة بفعل ناقص',['فعل ماضٍ ناقص','اسم كان/الفعل الناقص','خبر كان/الفعل الناقص']],
 ['ذهب الطالب إلى المدرسة','جملة فعلية',['فعل','فاعل ظاهر محتمل']],
 ['الطالب في المدرسة','جملة اسمية أو تركيب اسمي',['مبتدأ محتمل']],
 ['لن يهمل الطالب واجبه','جملة فعلية',['منصوب']],
 ['لم يذهب الطالب','جملة فعلية',['مجزوم']],
 ['يا طالب العلم اجتهد','أسلوب نداء',['حرف نداء','منادى']],
 ['هذا كتاب مفيد','جملة اسمية أو تركيب اسمي',['مبتدأ محتمل']],
 ['قرأ المعلم والطلاب الدرس','جملة فعلية',['فعل']]
];
for(const [sentence,kind,needles] of cases){
 const r=engine.analyze(sentence);
 assert.ok(r.tokens.length>=2,sentence+' token count');
 assert.ok(r.kind.includes(kind)||kind.includes(r.kind),sentence+' sentence kind '+r.kind);
 for(const needle of needles)assert.ok(r.tokens.some(t=>t.role.includes(needle)||t.m.kind.includes(needle)||t.case.includes(needle)),sentence+' expected '+needle);
}
const t=engine.analyze('في بيت الطالب');
assert.equal(t.tokens[0].role,'حرف جر');
assert.ok(t.tokens[1].role.includes('اسم مجرور'));
const prepSentence=engine.analyze('في بيت الطالب');
assert.equal(prepSentence.tokens[0].role,'حرف جر');
assert.ok(prepSentence.tokens[1].role.includes('اسم مجرور'));
const kanaResult=engine.analyze('كان الجو جميلا');
assert.ok(kanaResult.tokens[2].marker.includes('الفتحة'),'kana predicate accusative marker');
const innaResult=engine.analyze('إن الطالب مجتهد');
assert.ok(innaResult.tokens[1].marker.includes('الفتحة'),'inna noun accusative marker');
const userSentence=engine.analyze('ذهب خالد إلى المحل');
assert.equal(userSentence.sentence,'ذهب خالد إلى المحل');
assert.deepEqual(Array.from(userSentence.tokens,t=>t.word),['ذهب','خالد','إلى','المحل']);
assert.ok(userSentence.tokens.every(t=>t.explain&&t.role),'user-entered sentence receives per-word analysis');
assert.ok(userSentence.tokens[1].role.includes('فاعل'),'unlisted proper name is recognized as a subject candidate after a verb');
assert.ok(userSentence.tokens[2].role.includes('حرف جر'),'preposition in the submitted sentence is recognized');
const confidentSentence=engine.analyze('ذهب خالد وأخوه إلى المدرسة');
assert.equal(confidentSentence.confidence,100,'clear past-verb + coordinated subject + prepositional phrase should reach 100%');
assert.deepEqual(Array.from(confidentSentence.tokens,t=>t.role),[
 'فعل ماضٍ','فاعل ظاهر','اسم معطوف على الفاعل','حرف جر','اسم مجرور'
]);
assert.ok(confidentSentence.tokens.every(t=>t.confidence===1),'all roles in this verified pattern have full rule confidence');
assert.ok(confidentSentence.tokens[2].marker.includes('الأسماء الخمسة'),'coordinated أخوه has the five-noun waw marker');
const screenshotSentence=engine.analyze('ذهب خالد هو وأخوه إلى المدرسة');
assert.equal(screenshotSentence.confidence,100,'the exact six-word screenshot sentence should parse at 100% when every rule is resolved');
assert.deepEqual(Array.from(screenshotSentence.tokens,t=>t.role),[
 'فعل ماضٍ','فاعل ظاهر','ضمير منفصل للتوكيد','اسم معطوف على الفاعل','حرف جر','اسم مجرور'
]);
assert.ok(screenshotSentence.tokens.every(t=>t.confidence===1),'every word in the screenshot sentence should have full rule confidence');
assert.ok(screenshotSentence.tokens[3].marker.includes('الأسماء الخمسة'),'وأخوه should use the five-noun waw marker');
const morphology=engine.morphology('يكتب');
assert.ok(morphology.kind.includes('فعل'));
assert.ok(engine.analyze('الطالب مجتهد').warnings.some(x=>x.includes('غير مشكول')));
const r=engine.analyze('ذهبت الطالبة إلى الجامعة ثم قرأت الكتاب');
assert.ok(r.tokens.every(x=>x.word&&x.role&&x.explain));
assert.ok(r.tokens.some(x=>x.confidence<0.55),'uncertain analysis retained');
// Text-kind and multi-line coverage: Quran-marked input and verse-by-verse poetry lines.
const quranText=engine.analyzeText('إِنَّ اللَّهَ غَفُورٌ رَحِيمٌ ۝١');
assert.equal(quranText.genre.type,'quran','Quranic stop/verse marker should select Quran mode');
assert.equal(quranText.units.length,1,'single marked verse should remain one unit');
assert.ok(quranText.warnings.some(x=>x.includes('المصحف المعتمد')),'Quran mode must remind the user to verify the text against a trusted Mushaf');
const poetryText=engine.analyzeText('قفا نبك من ذكرى حبيب ومنزل\nبسقط اللوى بين الدخول فحومل');
assert.equal(poetryText.genre.type,'poetry','multiple Arabic lines should select poetry/text-line mode');
assert.equal(poetryText.units.length,2,'each poetry line should be analyzed separately');
assert.ok(poetryText.units.every(x=>x.tokens.length>0),'each verse line should receive word-level analysis');
const proseText=engine.analyzeText('الطالب مجتهد');
assert.equal(proseText.genre.type,'prose','ordinary single sentence should remain prose mode');
assert.equal(proseText.units.length,1,'single sentence should be one analysis unit');
console.log('Arabic Grammar Engine tests passed:',cases.length,'sentence patterns and word-by-word explanation checks.');
