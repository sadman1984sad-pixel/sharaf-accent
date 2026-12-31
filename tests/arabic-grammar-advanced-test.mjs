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
assert.equal(exact.genre.type,'quran','an exact Quranic excerpt is recognized without verse marks');
assert.equal(exact.quranMatch.status,'exact','Quran excerpt matches the corpus exactly');
assert.equal(exact.quranMatch.verseKey,'20:114','the phrase is located in Taha 20:114');
assert.ok(exact.units[0].tokens.length>=4,'all ordinary words in a Quranic excerpt are analyzed by the shared parser');
assert.ok(exact.units[0].tokens.every(t=>t.role&&t.explain),'each Quranic word receives an analysis explanation, not a phrase-specific canned result');
assert.ok(exact.confidence<100,'unresolved and ambiguous grammatical elements keep the completion indicator below 100');
assert.equal(exact.quranMatch.status,'exact','source matching is not conflated with grammatical completion');

const otherQuranSamples=[
 'قُلْ هُوَ ٱللَّهُ أَحَدٌ',
 'إِنَّآ أَعْطَيْنَـٰكَ ٱلْكَوْثَرَ',
 'إِنَّ ٱللَّهَ غَفُورٌ رَّحِيمٌ',
 'ٱلْحَمْدُ لِلَّهِ رَبِّ ٱلْعَـٰلَمِينَ'
];
for(const sample of otherQuranSamples){
 const result=engine.analyzeText(sample);
 assert.equal(result.quranMatch.status,'exact','an unrelated Quran verse/excerpt must match: '+sample);
 assert.ok(result.tokens.length>=3,'all words from unrelated Quran text go through general word analysis');
 assert.ok(result.units[0].tokens.every(t=>t.explain),'each unrelated verse token receives the same shared analysis output');
}
const taha=quran.surahs.find(s=>s.number===20);
const consecutive=taha.ayahs.find(a=>a.number===113).text+' '+taha.ayahs.find(a=>a.number===114).text;
const consecutiveResult=engine.analyzeText(consecutive,{mode:'quran'});
assert.equal(consecutiveResult.quranMatch.status,'exact','consecutive ayahs are matched as one continuous Quran excerpt');
assert.equal(consecutiveResult.quranMatch.matchKind,'consecutive-verse-excerpt','multi-ayah input is distinguished from a single verse');
assert.equal(consecutiveResult.quranMatch.verses.length,2,'both ayah references are retained for a multi-verse excerpt');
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
const subjunctiveFive=engine.analyzeText('لن يكتبوا الواجب');
assert.ok(subjunctiveFive.tokens[1].role.includes('فعل مضارع'),'present tense verb is identified after لن');
assert.ok(subjunctiveFive.tokens[1].case.includes('منصوب'),'present tense after لن is subjunctive');
assert.ok(subjunctiveFive.tokens[1].marker.includes('حذف النون'),'five-verb subjunctive deletes its nūn');

const jussiveFive=engine.analyzeText('لم يكتبوا الواجب');
assert.ok(jussiveFive.tokens[1].role.includes('فعل مضارع'),'present tense verb is identified after لم');
assert.ok(jussiveFive.tokens[1].case.includes('مجزوم'),'present tense after لم is jussive');
assert.ok(jussiveFive.tokens[1].marker.includes('حذف النون'),'five-verb jussive deletes its nūn');

const indicativeFive=engine.analyzeText('الطلاب يكتبون الدرس');
assert.ok(indicativeFive.tokens.some(t=>t.role.includes('فعل مضارع')&&t.marker.includes('ثبوت النون')),'five verbs retain nūn in indicative mood');

const broadParagraph=engine.analyzeText('كتب الطالب الدرس. ثم عاد إلى البيت، وقرأ كتاباً جديداً.');
assert.ok(broadParagraph.units.length>=2,'paragraph is split into multiple syntactic analysis units');
assert.ok(broadParagraph.units.every(u=>u.tokens.length>0),'each paragraph unit is analyzed');

const poetryWithContext=engine.analyzeText('إذا غامَرْتَ في شرفٍ مرومِ\nفلا تقنعْ بما دونَ النجومِ',{mode:'poetry'});
assert.equal(poetryWithContext.genre.type,'poetry','explicit poetry mode handles a complete classical couplet');
assert.equal(poetryWithContext.units.length,2,'poetry couplet is analyzed by hemistich line');

console.log('Advanced Arabic grammar tests passed: Quran reference integrity, source matching, prose/poetry modes, and core grammar constructions.');
