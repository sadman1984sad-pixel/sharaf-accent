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
const omittedSubject=engine.analyze('ذهب إلى المحل');
assert.ok(omittedSubject.tokens[0].role.includes('فعل ماضٍ'),'past verb remains identified');
assert.equal(omittedSubject.tokens[1].role,'حرف جر','preposition after an intransitive verb is not mistaken for subject');
assert.ok(omittedSubject.tokens[2].role.includes('اسم مجرور'),'object of preposition is parsed as genitive, not subject');
assert.ok(omittedSubject.tokens[0].explain.includes('ضمير مستتر'),'omitted subject is explained as an implicit pronoun');
const morphology=engine.morphology('يكتب');
assert.ok(morphology.kind.includes('فعل'));
assert.ok(engine.analyze('الطالب مجتهد').warnings.some(x=>x.includes('غير مشكول')));
const r=engine.analyze('ذهبت الطالبة إلى الجامعة ثم قرأت الكتاب');
assert.ok(r.tokens.every(x=>x.word&&x.role&&x.explain));
assert.ok(r.tokens.some(x=>x.confidence<0.55),'uncertain analysis retained');
console.log('Arabic Grammar Engine tests passed:',cases.length,'sentence patterns and word-by-word explanation checks.');
