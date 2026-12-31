import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const read=name=>fs.readFileSync(new URL('../'+name,import.meta.url),'utf8');
const sandbox={window:{},globalThis:{},document:undefined};
vm.runInNewContext(read('quran-uthmani-tanzil-v1.1.js'),sandbox);
vm.runInNewContext(read('arabic-grammar-engine-100.js'),sandbox);
vm.runInNewContext(read('arabic-grammar-advanced.js'),sandbox);
const engine=sandbox.window.SharafGrammarEngine;
assert.ok(engine,'Arabic grammar engine is available');
assert.ok(sandbox.window.SharafQuranText,'Tanzil reference is loaded');
const quran=sandbox.window.SharafQuranText;
assert.equal(quran.surahs.length,114,'all 114 surahs are present');
assert.equal(quran.surahs.reduce((n,s)=>n+s.ayahs.filter(a=>a.number>0).length,0),6236,'all 6,236 numbered ayahs are present');
assert.equal(quran.metadata.source,'Tanzil Project');
assert.equal(quran.metadata.version,'Uthmani, Version 1.1');
assert.ok(quran.metadata.termsOfUse.includes('CHANGING IT IS NOT ALLOWED'),'original Tanzil usage terms are retained');

const exact=engine.analyzeText('وقل رب زدني علما');
assert.equal(exact.genre.type,'quran','an exact Quranic excerpt is recognized without requiring verse marks');
assert.equal(exact.quranMatch.status,'exact','Quran excerpt matches the corpus exactly');
assert.equal(exact.quranMatch.verseKey,'20:114','the phrase is located in Taha 20:114');
assert.equal(exact.units[0].tokens.length,5,'attached waw and the imperative are separated for detailed analysis');
assert.ok(exact.units[0].tokens.some(t=>t.role==='منادى مضاف'),'ربِّ is parsed as a vocative annexed noun');
assert.ok(exact.units[0].tokens.some(t=>t.role.includes('مفعول به ثانٍ')&&t.alternatives.some(a=>a.includes('تمييز'))),'علماً exposes both the second-object and tamyiz readings');
assert.ok(exact.units[0].tokens.some(t=>t.role==='فعل أمر'),'imperative verbs are identified');
assert.ok(exact.confidence<100,'an unresolved contextual waw keeps the grammar completion below 100');
assert.ok(exact.quranMatch.status==='exact','source matching is not conflated with grammatical completion');

const near=engine.analyzeText('وقل ربي زدني علما');
assert.equal(near.genre.type,'quran-candidate','near Quran quote is treated as candidate rather than verified');
assert.equal(near.quranMatch.status,'near','a one-letter difference is not presented as exact');
assert.ok(near.confidence<exact.confidence,'near match lowers the completion indicator');
assert.ok(near.warnings.some(x=>x.includes('لا يطابقه حرفياً')),'near match explains the orthographic difference');

const fullVerse=quran.surahs.find(s=>s.number===20).ayahs.find(a=>a.number===114).text;
const whole=engine.analyzeText(fullVerse);
assert.equal(whole.quranMatch.status,'exact','full verse matches the read-only Tanzil corpus');
assert.equal(whole.quranMatch.matchKind,'full-verse','whole-verse match is distinguished from a quote');
assert.equal(whole.quranMatch.verseKey,'20:114');

const fakeMarked=engine.analyzeText('هذه عبارة غير قرآنية ۝');
assert.equal(fakeMarked.genre.type,'quran-unverified','Quranic stop marks alone do not authenticate a quote');
assert.equal(fakeMarked.quranMatch.status,'unverified');
const forcedQuran=engine.analyzeText('الطالب مجتهد',{mode:'quran'});
assert.equal(forcedQuran.genre.type,'quran-unverified','manual Quran mode still requires source matching');

const multiline=engine.analyzeText('الطالب مجتهد\nالمعلم حاضر');
assert.equal(multiline.genre.type,'multiline','auto mode does not assume every multi-line text is poetry');
const poem=engine.analyzeText('قفا نبك من ذكرى حبيب ومنزل\nبسقط اللوى بين الدخول فحومل',{mode:'poetry'});
assert.equal(poem.genre.type,'poetry','poetry mode is explicitly selected');
assert.equal(poem.units.length,2,'poetry lines are analyzed separately');
assert.ok(poem.warnings.some(x=>x.includes('الضرورة الشعرية')),'poetry mode warns about poetic license and context');

const noGender=engine.analyzeText('لا طالب مهمل');
assert.ok(noGender.grammarDomains.includes('لا النافية للجنس'),'negative-of-gender construction is detected');
assert.ok(noGender.tokens[1].role.includes('اسم لا'),'اسم لا is identified');
assert.ok(noGender.tokens[2].role.includes('خبر لا'),'خبر لا is identified');

const heart=engine.analyzeText('ظننت الطالب مجتهداً');
assert.ok(heart.grammarDomains.includes('أفعال القلوب'),'conjugated verbs of the heart are recognized');
assert.ok(heart.tokens[1].role.includes('مفعول به أول'),'first complement of ظن is identified');
assert.ok(heart.tokens[2].role.includes('مفعول به ثانٍ'),'second complement of ظن is identified');

const conditional=engine.analyzeText('إنْ تجتهدْ تنجحْ');
assert.ok(conditional.grammarDomains.includes('أسلوب الشرط'),'conditional construction is detected');
assert.ok(conditional.tokens[1].role.includes('فعل الشرط'),'conditional verb is identified');

const vocative=engine.analyzeText('يا طالب العلم');
assert.ok(vocative.grammarDomains.includes('النداء'),'vocative construction is detected');
assert.ok(vocative.tokens[0].role.includes('حرف نداء'),'vocative particle is identified');
assert.ok(vocative.tokens[1].role.includes('منادى'),'vocative noun is identified');

const exception=engine.analyzeText('حضر الطلاب إلا طالباً');
assert.ok(exception.grammarDomains.includes('الاستثناء'),'exception construction is detected');
assert.ok(exception.tokens.some(t=>t.role.includes('مستثنى بعد إلا')),'excluded noun is identified');

const verbal=engine.analyzeText('كتب الطالب الدرس');
assert.ok(verbal.tokens[1].role.includes('فاعل'),'verbal clause subject is identified');
assert.ok(verbal.tokens[2].role.includes('مفعول به'),'direct object is identified');
assert.ok(verbal.confidenceLabel.includes('اكتمال'),'the score is presented as rule completion, not probability');

const nominal=engine.analyzeText('الطالب مجتهد');
assert.ok(nominal.tokens[0].role.includes('مبتدأ'),'nominal clause subject is identified');
assert.ok(nominal.tokens[1].role.includes('خبر'),'nominal clause predicate is identified');

const idafa=engine.analyzeText('كتاب الطالب');
assert.ok(idafa.tokens[0].role.includes('مضاف'),'idafa head is identified');
assert.ok(idafa.tokens[1].role.includes('مضاف إليه'),'genitive annexed noun is identified');

const mutlaq=engine.analyzeText('قرأ الطالب قراءة');
assert.ok(mutlaq.grammarDomains.includes('المفعول المطلق'),'absolute object construction is detected');
assert.ok(mutlaq.tokens[2].role.includes('مفعول مطلق'),'verbal noun is identified as mafoul mutlaq');

const hal=engine.analyzeText('عاد الطالب مسروراً');
assert.ok(hal.grammarDomains.includes('الحال'),'circumstantial accusative is detected');

const time=engine.analyzeText('سافر الطالب صباحاً');
assert.ok(time.grammarDomains.includes('المفعول فيه (الظرف)'),'time adverb is detected');

const purpose=engine.analyzeText('وقف الطالب احتراماً للمعلم');
assert.ok(purpose.grammarDomains.includes('المفعول لأجله'),'causal verbal noun is detected');

console.log('Advanced Arabic grammar tests passed: Quran reference integrity, source matching, prose/poetry modes, and core grammar constructions.');
