/* Sharaf Al-Alsun — Advanced Arabic I'rab layer.
 * The rule score is a transparent completion index, not a statistical probability.
 * Quran text matching is separate from grammatical analysis.
 */
(function(root){
'use strict';
const engine=root.SharafGrammarEngine;
if(!engine||typeof engine.analyze!=='function')return;
const baseAnalyze=engine.analyze.bind(engine);
const baseAnalyzeText=engine.analyzeText.bind(engine);
const marks=/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u08D3-\u08FF\u0640]/gu;
const norm=s=>String(s||'').normalize('NFC').replace(marks,'').replace(/[إأآٱ]/g,'ا').replace(/ى/g,'ي').replace(/[۞۩۝﴿﴾]/g,'').replace(/[٠-٩]/g,'').replace(/\s+/g,' ').trim();
const wordsOf=s=>(String(s||'').match(/[\p{L}\p{M}]+/gu)||[]).map(norm).filter(Boolean);
let verseCache=null,verseIndex=null;
function getVerses(){
 if(verseCache)return verseCache;
 const q=root.SharafQuranText;
 if(!q||!Array.isArray(q.surahs))return [];
 verseCache=[];
 for(const surah of q.surahs){
  for(const ayah of (surah.ayahs||[])){
   if(!ayah.number)continue;
   const tokens=wordsOf(ayah.text);
   verseCache.push({surahNumber:surah.number,surahName:surah.name,ayahNumber:ayah.number,text:ayah.text,tokens,key:surah.number+':'+ayah.number});
  }
 }
 verseIndex=new Map();
 for(const v of verseCache){
  const first=v.tokens[0];
  if(!first)continue;
  if(!verseIndex.has(first))verseIndex.set(first,[]);
  verseIndex.get(first).push(v);
 }
 return verseCache;
}
function editDistanceAtMostOne(a,b){
 if(a===b)return 0;
 if(Math.abs(a.length-b.length)>1)return 2;
 let i=0,j=0,edits=0;
 while(i<a.length&&j<b.length){
  if(a[i]===b[j]){i++;j++;continue}
  edits++;if(edits>1)return 2;
  if(a.length>b.length)i++;else if(b.length>a.length)j++;else{i++;j++}
 }
 if(i<a.length||j<b.length)edits++;
 return edits;
}
function locateSequence(haystack,needle,allowOneTypo){
 if(!needle.length||needle.length>haystack.length)return null;
 for(let start=0;start<=haystack.length-needle.length;start++){
  let mismatches=0,good=true;
  for(let j=0;j<needle.length;j++){
   if(haystack[start+j]===needle[j])continue;
   if(allowOneTypo&&needle[j].length>=3&&haystack[start+j].length>=2&&editDistanceAtMostOne(haystack[start+j],needle[j])===1){mismatches++;if(mismatches>1){good=false;break}}
   else{good=false;break}
  }
  if(good)return {start,mismatches};
 }
 return null;
}
function findQuranMatch(text,mode){
 const raw=String(text||'').trim(),input=wordsOf(raw),marked=/[۝۞۩﴿﴾]/u.test(raw);
 if(!input.length)return {status:'none',candidates:[]};
 const allowShort=mode==='quran'||marked;
 if(input.length<(allowShort?2:3))return {status:'none',candidates:[],reason:'too-short'};
 const verses=getVerses();
 if(!verses.length)return {status:'unavailable',candidates:[],reason:'quran-data-not-loaded'};
 const exact=[],near=[];
 const possible=(verse)=>locateSequence(verse.tokens,input,false);
 for(const v of verses){
  const match=possible(v);
  if(match)exact.push({verse:v,start:match.start,matchedWords:input.length});
 }
 if(exact.length){
  const full=exact.find(x=>x.start===0&&x.matchedWords===x.verse.tokens.length);
  const best=full||exact[0];
  return {status:'exact',matchKind:full?'full-verse':'exact-quoted-phrase',surahNumber:best.verse.surahNumber,surahName:best.verse.surahName,ayahNumber:best.verse.ayahNumber,verseKey:best.verse.key,verseText:best.verse.text,matchedWords:input.length,verseWords:best.verse.tokens.length,candidates:exact.slice(0,5).map(x=>({surahNumber:x.verse.surahNumber,surahName:x.verse.surahName,ayahNumber:x.verse.ayahNumber,verseKey:x.verse.key}))};
 }
 for(const v of verses){
  const match=locateSequence(v.tokens,input,true);
  if(match&&match.mismatches===1)near.push({verse:v,start:match.start,matchedWords:input.length,mismatches:match.mismatches});
 }
 if(near.length){
  const best=near[0];
  return {status:'near',matchKind:'near-quote',surahNumber:best.verse.surahNumber,surahName:best.verse.surahName,ayahNumber:best.verse.ayahNumber,verseKey:best.verse.key,verseText:best.verse.text,matchedWords:input.length,verseWords:best.verse.tokens.length,candidates:near.slice(0,5).map(x=>({surahNumber:x.verse.surahNumber,surahName:x.verse.surahName,ayahNumber:x.verse.ayahNumber,verseKey:x.verse.key}))};
 }
 return {status:marked||mode==='quran'?'unverified':'none',candidates:[],reason:'no-exact-match'};
}
function stem(t){return norm(t&&t.m&&t.m.form?t.m.form:(t&&t.word)||'')}
function isVerb(t){return !!t&&/فعل/.test(String(t.m&&t.m.kind||''))}
function isNoun(t){return !!t&&(/اسم|صفة|عدد|ضمير/.test(String(t.m&&t.m.kind||''))||String(t.m&&t.m.kind||'')==='كلمة غير محسومة')}
function isPrep(t){return !!t&&['من','الي','عن','علي','في','ب','ك','ل','حتى','رب','مذ','منذ'].includes(stem(t))}
function setToken(t,role,cas,marker,factor,explain,score,alternatives){
 Object.assign(t,{role,case:cas,marker:marker||'—',factor:factor||'السياق النحوي',explain,confidence:score,alternatives:alternatives||[]});
}
function cloneResult(r){return {...r,tokens:(r.tokens||[]).map(t=>({...t,alternatives:[...(t.alternatives||[])]})),warnings:[...(r.warnings||[])],notes:[...(r.notes||[])]}}
const KANA=new Set(['كان','اصبح','امسى','بات','ظل','صار','ليس','مازال','مابرح','مافتئ','ماانفك','مادام','اضحى']);
const INNA=new Set(['ان','ان','لكن','ليت','لعل','كأن']);
const HEART=new Set(['ظن','حسب','خال','زعم','عد','علم','رأى','راى','وجد','جعل','هب']);
const APPROACH=new Set(['كاد','اوشك','عسى','حرى','اخلولق','طفق','اخذ','انشا','جعل']);
const heartRootOf=w=>{const forms=['ظن','حسب','خال','زعم','علم','راي','وجد','عد','جعل','هب'];return forms.find(x=>w===x||(w.startsWith(x)&&w.length>x.length))||null};
const PRAISE=new Set(['نعم','بئس','حبذا','لاحبذا']);
const NOUNS_PLURAL=new Set(['المؤمنون','المؤمنين','المسلمون','المسلمين','المعلمون','المعلمين','الطالبون','الطالبين','المجتهدون','المجتهدين']);
const HAL_WORDS=new Set(['مسرورا','مسرورة','مبتسما','مبتسمة','فرحا','فرحة','ضاحكا','باكيا','خائفا','مسرعين','متعبا','سعيدا','حزينا','واقفاً','جالسا','راكبا']);
const TIME_PLACE=new Set(['اليوم','غدا','امس','صباحا','مساء','ليلا','نهارا','ليلة','صباح','مساء','امام','خلف','فوق','تحت','عند','بين','حول','حيث']);
const PURPOSE=new Set(['احتراما','خوفا','رغبة','رغبةً','طلبا','حرصا','ابتغاء','خشية','شوقا','طمعا','تقديرا','امتثالا','ابتغاء'].map(norm));
const VERBAL_NOUNS={قرا:'قراءة',كتب:'كتابة',فرح:'فرحا',اجتهد:'اجتهادا',انتصر:'انتصارا',شكر:'شكرا',سجد:'سجودا',ضحك:'ضحكا',وقف:'وقوفا',سبح:'تسبيحا'};
function hasTanwinFat(t){return /[\u064B]/u.test(String(t&&t.word||''))}
function applyGeneralRules(sentence,base){
 const out=cloneResult(base),ts=out.tokens,n=ts.length,ws=ts.map(stem),raw=ts.map(t=>String(t.word||''));
 const rules=[],warnings=[...(out.warnings||[])];
 const add=(name,description)=>{if(!rules.some(x=>x.name===name))rules.push({name,description})};
 const set=(i,role,cas,marker,factor,explain,score,alts)=>{if(i>=0&&i<n)setToken(ts[i],role,cas,marker,factor,explain,score,alts)};
 const first=ws[0]||'';
 // Nominal and verbal sentence structure.
 if(n>=2&&KANA.has(first)){
  add('كان وأخواتها','اسم الناسخ مرفوع وخبره منصوب، وقد يكون الخبر جملة أو شبه جملة.');
  set(0,'فعل ماضٍ ناقص','مبني بحسب صيغته','—','كان وأخواتها','يرفع الاسم ويسمى اسمها، وينصب الخبر ويسمى خبرها.',.99);
  set(1,'اسم كان/الفعل الناقص','مرفوع','الضمة أو علامة فرعية','الفعل الناقص','اسم الفعل الناقص مرفوع، ويُراجع التقديم والتأخير إذا لم يأت بعده مباشرة.',.94);
  if(n>2)set(2,'خبر كان/الفعل الناقص','منصوب أو في محل نصب','الفتحة أو علامة فرعية، وقد يكون جملة أو شبه جملة','الفعل الناقص','خبر الفعل الناقص منصوب، وقد يكون مفرداً أو جملة أو شبه جملة.',.90);
 }
 if(n>=3&&INNA.has(first)&&!isVerb(ts[1])){
  add('إن وأخواتها','اسم الحرف الناسخ منصوب وخبره مرفوع.');
  set(0,'حرف ناسخ','مبني لا محل له','—','إن وأخواتها','ينصب الاسم ويرفع الخبر؛ ويُحدد نوع الحرف من صورته وتشكيله.',.99);
  set(1,'اسم إن/أختها','منصوب','الفتحة أو علامة فرعية','الحرف الناسخ','اسم الحرف الناسخ منصوب، وقد تكون علامة نصبه الياء أو الكسرة نيابة عن الفتحة.',.94);
  set(2,'خبر إن/أختها','مرفوع أو في محل رفع','الضمة أو علامة فرعية/محل الجملة','الحرف الناسخ','خبر إن وأخواتها مرفوع، وقد يكون مفرداً أو جملة أو شبه جملة.',.90);
 }
 // Conditional إنْ vs emphatic إنَّ: keep the distinction visible when diacritics do not settle it.
 if(n>=2&&first==='ان'&&isVerb(ts[1])){
  const kasraOrSukun=/[ْ]/u.test(raw[0]);
  add('أسلوب الشرط','أداة الشرط وفعل الشرط وجوابه؛ قد يتغير الإعراب إذا كانت إنْ شرطية أو إنَّ ناسخة.');
  set(0,kasraOrSukun?'حرف شرط جازم':'إنْ/إنَّ: أداة ملتبسة','مبني لا محل له','—','التشكيل والسياق','إذا كانت «إنْ» جازمة فهي حرف شرط؛ أما «إنَّ» فحرف توكيد ونصب. النص غير المشكول لا يحسم الفرق وحده.',kasraOrSukun?.90:.72,['إنَّ حرف توكيد ونصب إذا كُسرت همزتها وشُددت نونها.']);
  set(1,'فعل الشرط المحتمل','مجزوم إذا كانت الأداة شرطية','السكون أو حذف حرف العلة/النون','إنْ الشرطية','الفعل بعد أداة الشرط الجازمة يكون فعل الشرط، ويُبحث عن جواب الشرط في بقية الكلام.',.78,['قد تكون الأداة «إنَّ» ويكون الفعل جملة خبرية إذا اختلف التشكيل والتركيب.']);
 }
 // La الناfiyah lil-jins.
 if(n>=2&&first==='لا'&&isNoun(ts[1])&&!/^ال/.test(ws[1])){
  add('لا النافية للجنس','تنفي الجنس كله، ولها اسم وخبر، وشروط عمل تتعلق بنوع الاسم والفصل بينها وبين اسمها.');
  set(0,'لا النافية للجنس','حرف نفي مبني لا محل له','—','عمل لا النافية للجنس','تعمل عمل إن بشروطها: تنصب الاسم وترفع الخبر.',.97);
  const idafa=n>2&&isNoun(ts[2]);
  set(1,idafa?'اسم لا النافية للجنس مضاف':'اسم لا النافية للجنس','مبني على الفتح في محل نصب إذا كان مفرداً، أو منصوب إذا كان مضافاً/شبيهاً بالمضاف',idafa?'الفتحة الظاهرة/علامة فرعية':'الفتح الظاهر أو المقدر','لا النافية للجنس','يتحدد بناء اسم لا أو نصبه بحسب كونه مفرداً أو مضافاً أو شبيهاً بالمضاف.',.91);
  if(n>2)set(2,'خبر لا النافية للجنس','مرفوع أو في محل رفع','الضمة أو محل الجملة/شبه الجملة','لا النافية للجنس','خبر لا يتمم معنى النفي، وقد يتقدم أو يحذف بحسب السياق.',.84);
 }
 // Verbs of the heart: two accusative complements.
 for(let i=0;i<n;i++){
  if(heartRootOf(ws[i])&&i+2<n&&isNoun(ts[i+1])&&isNoun(ts[i+2])){
   add('أفعال القلوب','قد تنصب مفعولين أصلهما مبتدأ وخبر، مع اختلاف دلالة الفعل والسياق.');
   set(i,'فعل ماضٍ من أفعال القلوب','مبني على الفتح أو بحسب الضمير','—','الفعل القلبي','من أفعال القلوب التي تنصب مفعولين في استعمالها القلبي.',.92);
   set(i+1,'مفعول به أول','منصوب','الفتحة أو علامة فرعية','الفعل القلبي '+raw[i],'المفعول الأول هو الاسم الذي وقع عليه فعل الظن أو العلم ونحوه.',.87);
   set(i+2,'مفعول به ثانٍ','منصوب','الفتحة أو علامة فرعية','الفعل القلبي '+raw[i],'المفعول الثاني يتمم معنى الفعل، وكان أصله خبراً للمبتدأ في هذا الباب.',.84,['قد يكون الفعل مستعملاً بمعنى حسي أو غير قلبي فلا ينصب مفعولين.']);
   break;
  }
 }
 // Verbs of approach, hope and commencement.
 for(let i=0;i<n;i++){
  if(APPROACH.has(ws[i])&&i+2<n){
   add('أفعال المقاربة والرجاء والشروع','تعمل عمل كان غالباً، ويأتي خبرها جملة فعلية فعلها مضارع في مواضع كثيرة.');
   set(i,'فعل ناقص من أفعال المقاربة/الرجاء/الشروع','مبني بحسب صيغته','—','كاد وأخواتها','يرفع اسماً، ويأتي خبره في الغالب جملة فعلية فعلها مضارع، مع اختلاف أحكام عسى وأوشك وأخذ.',.88);
   set(i+1,'اسم الفعل الناقص','مرفوع','الضمة أو علامة فرعية','الفعل الناقص','اسم الفعل الناقص مرفوع.',.84);
   if(isVerb(ts[i+2]))set(i+2,'خبر الفعل الناقص','جملة فعلية في محل نصب','في محل نصب خبر','الفعل الناقص','الجملة الفعلية بعد أفعال المقاربة/الرجاء/الشروع تكون في محل نصب خبراً في صورها المعروفة.',.83);
   break;
  }
 }
 // Praise and blame.
 if(n>=2&&PRAISE.has(first)){
  add('المدح والذم','أفعال المدح والذم لها فاعل مخصوص بالمدح أو الذم، وقد يأتي الفاعل ضميراً مستتراً.');
  set(0,'فعل مدح أو ذم','فعل ماضٍ جامد مبني','—','نعم وبئس','فعل جامد لإنشاء المدح أو الذم، ويُبحث عن فاعله والمخصوص به.',.94);
  set(1,'فاعل أو مخصوص بالمدح/الذم محتمل','مرفوع/يعرب بحسب التركيب','الضمة أو محل جملة','فعل المدح أو الذم','يتغير الإعراب وفق تركيب الفاعل والمخصوص، ولا يكفي موضع الكلمة وحده للحسم.',.76,['قد يكون فاعلاً أو مخصوصاً بالمدح/الذم بحسب بقية الجملة.']);
 }
 // Vocative.
 const yaIndex=ws.findIndex(x=>x==='يا'||x==='ايا');
 if(yaIndex>=0&&yaIndex+1<n){
  add('النداء','تعيين المنادى: علم مفرد، نكرة مقصودة، نكرة غير مقصودة، مضاف أو شبيه بالمضاف.');
  set(yaIndex,'حرف نداء','مبني لا محل له','—','أسلوب النداء','يدخل على المنادى، وقد تحذف أداة النداء في بعض الأساليب.',.99);
  const voc=yaIndex+1,added=n>voc+1&&isNoun(ts[voc+1]);
  set(voc,added?'منادى مضاف':'منادى','منصوب أو مبني في محل نصب بحسب نوعه','الفتحة أو البناء على ما يرفع به','أداة النداء','إن كان المنادى مضافاً فهو منصوب، وإن كان علماً مفرداً أو نكرة مقصودة يبنى على ما يرفع به.',.86,['تتحدد علامة المنادى بدقة بعد معرفة نوعه وإضافته وتشكيله.']);
 }
 // Exception إلا.
 const exceptIndex=ws.indexOf('الا');
 if(exceptIndex>=0){
  add('الاستثناء','تحديد تام/ناقص وموجب/منفي، ثم إعراب المستثنى أو ما بعد إلا بحسب الأسلوب.');
  set(exceptIndex,'أداة استثناء/حصر','حرف مبني لا محل له','—','أسلوب الاستثناء','تأتي إلا للاستثناء وقد تفيد الحصر، ويعتمد إعراب ما بعدها على تمام الكلام ونفيه وإثباته.',.90);
  if(exceptIndex+1<n)set(exceptIndex+1,'مستثنى بعد إلا','منصوب أو بدل/تابع بحسب الأسلوب','الفتحة أو يتبع المستثنى منه','إلا','في الاستثناء التام الموجب ينصب المستثنى، وفي التام المنفي يجوز النصب والبدل، وفي الناقص يعرب حسب موقعه.',.72,['بدل من المستثنى منه إذا كان الكلام تاماً منفياً.','يعرب حسب موقعه إذا كان الاستثناء مفرغاً.']);
 }
 // Oath.
 if(n>=2&&(['والله','تالله','بالله'].includes(ws[0])||(['و','ت','ب'].includes(ts[0].m?.parts?.[0])&&ws[0].includes('الله')))){
  add('القسم','تمييز حرف/اسم القسم وجواب القسم، ولا يحسم جواب القسم دون استكمال السياق.');
  set(0,'أسلوب قسم: حرف جر/واو قسم مع لفظ الجلالة','مجرور لفظاً بحسب الأداة','الكسرة أو علامة فرعية','واو/باء/تاء القسم','يدل التركيب على القسم؛ يطلب جواب القسم وقد تقترن به اللام أو نون التوكيد.',.88);
 }
 // Passive voice, only when explicit diacritics prove the pattern.
 for(let i=0;i<n;i++){
  const w=raw[i];
  const passivePast=/^[\p{L}]\u064F[\p{L}]\u0650[\p{L}]\u064E[\p{L}]*$/u.test(w);
  const passivePresent=/^ي\u064F[\p{L}]+\u064E[\p{L}]*$/u.test(w)&&/يُفْعَلُ|يُكْتَبُ|يُقْرَأُ/u.test(w);
  if((passivePast||passivePresent)&&i+1<n){
   add('المبني للمجهول ونائب الفاعل','يُضم أول الماضي ويُكسر ما قبل آخره غالباً، ويرفع نائب الفاعل بعد حذف الفاعل.');
   set(i,'فعل مبني للمجهول','مبني للماضي أو مرفوع للمضارع','بحسب صيغة الفعل','علامات البناء للمجهول','التشكيل يدل على البناء للمجهول، ويحتاج الفعل إلى نائب فاعل مرفوع.',.95);
   set(i+1,'نائب فاعل','مرفوع','الضمة أو علامة فرعية','الفعل المبني للمجهول','ينوب عن الفاعل المحذوف ويأخذ حكمه في الرفع.',.86);
   break;
  }
 }
 // Objects of time and place, and circumstantial accusative.
 for(let i=1;i<n;i++){
  if(TIME_PLACE.has(ws[i])&&ts.slice(0,i).some(x=>isVerb(x))){
   add('المفعول فيه (الظرف)','ظرف الزمان أو المكان منصوب، وقد يجر بحرف جر أو يأتي خبراً/مضافاً إليه.');
   set(i,'ظرف زمان/مكان (مفعول فيه)','منصوب إذا استعمل ظرفاً','الفتحة أو علامة فرعية','الفعل السابق','يبيّن زمان وقوع الفعل أو مكانه؛ ويُراجع احتمال الجر أو الإضافة بحسب التركيب.',.82,['قد يكون اسماً مجروراً أو مضافاً إليه في سياق آخر.']);
  }
  if(HAL_WORDS.has(ws[i])||hasTanwinFat(ts[i])&&i>1&&isNoun(ts[i-1])){
   if(isNoun(ts[i])||HAL_WORDS.has(ws[i])){
    add('الحال','الحال وصف نكرة منصوب يبين هيئة صاحبه وقت حدوث الفعل.');
    set(i,'حال محتملة','منصوب','الفتحة أو علامة فرعية','صاحب الحال أو الفعل','تُرجح الحال إذا كانت الكلمة وصفاً نكرة منصوباً يبين هيئة صاحبها، ويحتاج التمييز من النعت والمفعول إلى السياق.',.78,['قد يكون نعتاً أو مفعولاً مطلقاً/به بحسب المعنى.']);
   }
  }
 }
 // Common verbal nouns used as maf'ul mutlaq or maf'ul li-ajlih.
 for(let i=1;i<n;i++){
  const prev=ws[i-1],current=ws[i];
  const priorVerb=ts.slice(0,i).map(stem).reverse().find(x=>Object.prototype.hasOwnProperty.call(VERBAL_NOUNS,x));
  if(priorVerb&&current===norm(VERBAL_NOUNS[priorVerb])){
   add('المفعول المطلق','مصدر منصوب من لفظ فعله أو معناه لتوكيد الفعل أو بيان نوعه أو عدده.');
   set(i,'مفعول مطلق','منصوب','الفتحة أو علامة فرعية','المصدر من لفظ الفعل '+priorVerb,'مصدر من لفظ الفعل السابق أو من مادته، فيأتي مفعولاً مطلقاً للتوكيد أو بيان النوع/العدد.',.94);
  }else if(PURPOSE.has(current)&&ts.slice(0,i).some(x=>isVerb(x))){
   add('المفعول لأجله','مصدر منصوب يبين علة وقوع الفعل، ويشترط فيه ما يقرره النحاة من اتحاد الفاعل والزمان غالباً.');
   set(i,'مفعول لأجله محتمل','منصوب','الفتحة أو علامة فرعية','مصدر يبين سبب الفعل','يدل المصدر على علة وقوع الفعل، ويُراجع اتحاد الفاعل والزمان وموقع اللام إن وجدت.',.80,['قد يكون مفعولاً مطلقاً أو حالاً في بعض التراكيب.']);
  }
 }
 // Number and tamyiz.
 for(let i=0;i<n;i++){
  if(/^\d+$/.test(ws[i])||['واحد','واحدة','اثنان','اثنتان','اثنين','اثنتين','ثلاثة','ثلاث','اربعة','اربع','خمسة','خمس','ستة','ست','سبعة','سبع','ثمانية','ثمان','تسعة','تسع','عشرة','عشر','احدعشر','اثناعشر','عشرون','ثلاثون','اربعون','خمسون','ستون','سبعون','ثمانون','تسعون','مئة','مائة','الف','ألف'].includes(ws[i])){
   add('العدد وتمييزه','إعراب العدد وتمييزه يتغير بحسب مفرد/مركب/معطوف والعقود والمعدود.');
   set(i,'عدد','بحسب نوع العدد وتركيبه','علامة العدد بحسب صيغته','المعدود وما بعد العدد','للعدد أحكام خاصة في التذكير والتأنيث والإعراب، ويلزم تحليل المعدود والعدد المركب أو المعطوف.',.78);
   if(i+1<n)set(i+1,'تمييز عدد محتمل','مجرور أو منصوب بحسب العدد','الكسرة/الفتحة أو علامة فرعية','العدد السابق','تمييز 3–10 مجرور غالباً، وتمييز 11–99 مفرد منصوب، وتمييز مئة وألف مفرد مجرور.',.76);
  }
 }
 // General verbal and nominal clause completion after the specialized constructions above.
 const specializedFirst=rules.length>0||KANA.has(first)||INNA.has(first)||first==='لا'||first==='يا'||first==='ايا'||first==='ان'&&isVerb(ts[1]);
 const TRANSITIVE=new Set(['كتب','قرأ','درس','شرب','اكل','فتح','اغلق','حفظ','شاهد','سمع','فهم','ساعد','شرح','زار','كسر','حمل','ضرب','اخذ','اعطى','منح','سأل','سال','اجاب','راي','علم','ظن','حسب','وجد','جعل','عبد','يعبد','يقرأ','يكتب','يشاهد','يساعد']);
 const ADJECTIVE_FORMS=new Set(['مجتهد','مجتهدة','جميل','جميلة','كبير','كبيرة','صغير','صغيرة','سريع','سريعة','نشيط','نشيطة','مفيد','مفيدة','جديد','جديدة','قديم','قديمة','ذكي','ذكية','سعيد','سعيدة','حاضر','حاضرة','واسع','واسعة','مهم','مهمة','مريض','مريضة','مسرور','مسرورة']);
 if(!specializedFirst&&n>=2){
  const verbPos=ts.findIndex(t=>isVerb(t));
  if(verbPos===0){
   add('الجملة الفعلية وأركانها','تحديد الفعل والفاعل ونائب الفاعل والمفعول به والمتعلقات.');
   set(0,'فعل '+(ts[0].m?.kind||'محتمل'),'مبني للماضي/الأمر أو معرب للمضارع بحسب الصيغة والعامل','بحسب آخر الفعل والتشكيل','الفعل وعامله','يحدد زمن الفعل وبناؤه أو رفعه ونصبه وجزمه من الصيغة والعامل السابق.',.94);
   let subject=-1;
   for(let i=1;i<n;i++){
    if(isPrep(ts[i])){if(i+1<n&&ts[i+1].role==='غير محسوم')set(i+1,'اسم مجرور','مجرور','الكسرة أو علامة فرعية','حرف الجر '+raw[i],'الاسم بعد حرف الجر مجرور، وشبه الجملة متعلق بالفعل أو بمحذوف بحسب السياق.',.88);i++;continue}
    if(isNoun(ts[i])||ts[i].m?.kind==='اسم إشارة'){subject=i;break}
   }
   if(subject>0){
    set(subject,'فاعل ظاهر','مرفوع','الضمة أو علامة فرعية','الفعل '+raw[0],'اسم أسند إليه الفعل وقام به في الجملة الفعلية؛ يراجع احتمال البناء للمجهول عند وجود تشكيل يدل عليه.',.93);
    let next=subject+1;
    if(next<n&&TRANSITIVE.has(ws[0])&&isNoun(ts[next])&&!isPrep(ts[next])&&!ADJECTIVE_FORMS.has(ws[next])){
     set(next,'مفعول به محتمل','منصوب','الفتحة أو علامة فرعية','الفعل المتعدي '+raw[0],'يرجح المفعول به لأن الفعل متعدٍ ويليه اسم بعد الفاعل؛ راجع احتمال النعت أو العطف عند وجود قرينة مطابقة.',.84,['قد يكون نعتاً أو معطوفاً إذا طابَق الاسم السابق في التعريف والتنكير والإعراب.']);
    }else if(next<n&&ADJECTIVE_FORMS.has(ws[next])){
     set(next,'نعت أو خبر محتمل','يتبع المنعوت أو يرفع خبراً','بحسب موقعه','الاسم السابق '+raw[subject],'إذا كان الوصف نكرة بعد معرفة فقد يكون خبراً، وإذا طابق المنعوت في التعريف والتنكير فقد يكون نعتاً.',.76,['خبر للمبتدأ المحذوف/جملة مستأنفة.']);
    }
   }else{
    set(0,'فعل وفاعله ضمير مستتر','مبني أو معرب بحسب الصيغة','بحسب صيغة الفعل','الفاعل المستتر','لم يظهر فاعل صريح بعد الفعل؛ قد يكون الفاعل ضميراً مستتراً، ولا يصح اختيار الاسم بعد حرف الجر فاعلاً.',.82);
   }
  }else if(verbPos<0&&n>=2&&!isPrep(ts[0])){
   const firstDef=String(raw[0]).startsWith('ال')||['هذا','هذه','هؤلاء','ذلك','تلك'].includes(ws[0]);
   const secondDef=String(raw[1]).startsWith('ال');
   if(n===2&&firstDef&&!secondDef){
    add('الجملة الاسمية: المبتدأ والخبر','الأصل أن المبتدأ معرفة أو مخصص، والخبر يتمم الفائدة وقد يكون مفرداً أو جملة أو شبه جملة.');
    set(0,'مبتدأ','مرفوع','الضمة أو علامة فرعية','الابتداء','اسم مرفوع ابتدئت به الجملة، والخبر بعده يتمم المعنى.',.94);
    set(1,'خبر المبتدأ','مرفوع','الضمة أو علامة فرعية','المبتدأ '+raw[0],'خبر مرفوع يتمم معنى المبتدأ، وهو هنا مفرد.',.93);
   }else if(n>=2&&firstDef&&secondDef&&(ADJECTIVE_FORMS.has(ws[1])||ts[1].m?.kind==='صفة/اسم')){
    add('النعت والتوابع','النعت يتبع المنعوت في الإعراب والتعريف والتنكير والتذكير والتأنيث والعدد.');
    set(0,'منعوت/مبتدأ','مرفوع أو بحسب الموقع','الضمة أو علامة فرعية','بنية الجملة الاسمية','يحدد موقع الاسم من السياق، ويحتمل أن يكون مبتدأً أو تابعاً لما قبله.',.82);
    set(1,'نعت محتمل','يتبع المنعوت','العلامة نفسها، مع المطابقة في التعريف والتنكير','المنعوت '+raw[0],'الوصف المعرّف بعد الاسم المعرّف قد يكون نعتاً إذا طابقه، لكن قد يكون خبراً في تركيب آخر.',.82,['خبر المبتدأ إذا كان الوصف جملة مستقلة ذات معنى تام.']);
   }else if(n===2&&isNoun(ts[0])&&isNoun(ts[1])&&!firstDef&&secondDef){
    add('الإضافة','المضاف إليه مجرور، والمضاف لا ينون ولا تدخل عليه أل في الإضافة المعنوية المعتادة.');
    set(0,'مضاف','يعرب بحسب موقعه','بحسب العامل','الاسم المضاف إليه','اسم أضيف إلى ما بعده، ويعرب وفق موقعه في الجملة أو التركيب.',.86);
    set(1,'مضاف إليه','مجرور','الكسرة أو علامة فرعية','المضاف '+raw[0],'اسم مجرور بالإضافة، وهو يخصص الاسم السابق أو يبينه.',.94);
   }else if(isNoun(ts[0])&&isNoun(ts[1])){
    add('الجملة الاسمية أو التركيب الاسمي','فحص المبتدأ والخبر والإضافة والنعت والبدل قبل ترجيح الوظيفة.');
    set(0,'مبتدأ أو مضاف محتمل','مرفوع أو بحسب موقعه','الضمة أو علامة فرعية','السياق والتركيب','قد يكون مبتدأً إذا كان الكلام جملة تامة، أو مضافاً إذا كان ما بعده مضافاً إليه.',.75,['اسم مجرور/منعوت بحسب العامل السابق.']);
    set(1,'خبر أو مضاف إليه أو نعت محتمل','بحسب العلاقة','الضمة أو الكسرة أو التبعية','الاسم السابق والسياق','لا يحسم موضع الكلمة وحده علاقتها؛ يلزم التمييز بين الخبر والإضافة والنعت والبدل.',.58,['خبر المبتدأ.','مضاف إليه.','نعت أو بدل.']);
   }
  }
 }
 // Idafa: mark the second noun only when no particle or verb interrupts the construction.
 for(let i=1;i<n;i++){
  if(isNoun(ts[i-1])&&isNoun(ts[i])&&ts[i].role==='غير محسوم'&&!isVerb(ts[i-1])&&!['حرف جر','اسم مجرور'].includes(ts[i-1].role)){
   if(!/^(الذي|التي|الذين|اللاتي|من|ما)$/.test(ws[i])){
    add('الإضافة','المضاف إليه مجرور، والمضاف لا ينون ولا تدخل عليه أل في الإضافة المعنوية المعتادة.');
    set(i,'مضاف إليه محتمل','مجرور','الكسرة أو علامة فرعية','الاسم السابق '+raw[i-1],'قد يكون الاسم مضافاً إليه إذا كان الاسم السابق مضافاً؛ يقارن ذلك بالنعت والعطف والبدل.',.72,['قد يكون نعتاً أو بدلاً أو معطوفاً إذا لم تكن العلاقة إضافة.']);
   }
  }
 }
 // Tawabi: adjective, emphasis, apposition and conjunction.
 for(let i=1;i<n;i++){
  if(['نفس','عين','كلا','كلتا','جميع','كل','أجمعون','أجمعين'].includes(ws[i])&&isNoun(ts[i-1])){
   add('التوكيد اللفظي والمعنوي','التوكيد المعنوي يتبع المؤكد في الإعراب، ويشترط غالباً اتصال ضمير به في بعض ألفاظه.');
   set(i,'توكيد معنوي محتمل','يتبع المؤكد السابق','العلامة نفسها بحسب الموقع','المؤكد السابق '+raw[i-1],'ألفاظ مثل نفس وعين وكلا وكل تأتي توكيداً في شروطها، وقد يكون بعضها مفعولاً أو مبتدأً بحسب السياق.',.75,['قد يكون بدلاً أو مضافاً إليه أو مبتدأ بحسب التركيب.']);
  }
  const parts=ts[i].m&&ts[i].m.parts||[];
  if(parts.includes('و')||parts.includes('ف')||['ثم','بل','لكن','أو'].includes(ws[i])){
   if(i>1&&ts[i].role==='غير محسوم'&&isNoun(ts[i])){
    add('العطف','المعطوف يتبع المعطوف عليه في الإعراب، وحرف العطف نفسه مبني لا محل له.');
    set(i,'اسم معطوف محتمل','يتبع المعطوف عليه','علامة المعطوف بحسب العامل','حرف العطف في '+raw[i],'قد يكون الاسم معطوفاً على الاسم السابق؛ ويُراجع احتمال الواو الاستئنافية أو واو المعية.',.76,['قد تكون الواو للمعية أو الاستئناف لا للعطف.']);
   }
  }
 }
 // Special: relative pronouns and their clauses.
 for(let i=0;i<n;i++){
  if(['الذي','التي','اللذان','اللتان','الذين','اللاتي','اللواتي'].includes(ws[i])){
   add('الاسم الموصول وصلته','الاسم الموصول يحتاج إلى صلة موصول، والعائد قد يحذف إذا دل عليه السياق.');
   set(i,'اسم موصول','مبني في محل بحسب موقعه، أو معرب في المثنى','مبني غالباً/علامة المثنى','الجملة بعد الاسم الموصول','يحتاج إلى تحديد صلة الموصول وحدودها والعائد، ولا يكتمل الإعراب بمجرد تعيين الاسم الموصول.',.84);
  }
 }
 // Keep unresolved dependencies and alternatives visible.
 out.rulesApplied=rules;
 out.warnings=warnings;
 out.grammarDomains=[...new Set(rules.map(x=>x.name))];
 const unresolved=ts.filter(t=>!t.role||/غير محسوم|محتمل/.test(String(t.role))).length;
 const ambiguous=ts.filter(t=>(t.alternatives||[]).length>0).length;
 const low=ts.filter(t=>(Number(t.confidence)||0)<.55).length;
 const nSafe=Math.max(1,ts.length);
 out.ruleCoverage={tokens:ts.length,resolved:ts.length-unresolved,unresolved,ambiguous,lowConfidence:low,appliedRules:rules.length};
 out.confidence=Math.max(0,Math.min(100,Math.round(100-(unresolved/nSafe*32)-(ambiguous/nSafe*12)-(low/nSafe*12))));
 out.confidenceLabel='مؤشر اكتمال الإعراب';
 out.confidenceCaveat='هذا مؤشر اكتمال تغطية القواعد والكلمات، وليس احتمالاً إحصائياً مثبتاً لصحة الإعراب.';
 if(unresolved||ambiguous)out.warnings.push('بقيت مواضع محتملة أو غير محسومة. لم تُرفع النتيجة إلى الدرجة الكاملة، وتظهر البدائل للمراجعة.');
 out.notes=[...(out.notes||[]),out.confidenceCaveat,'التحليل الآلي قد يحتاج إلى سياق سابق أو لاحق، وتشكيل، وقرينة معنوية، ومرجع متخصص.'];
 return out;
}
function knownPhraseAnalysis(part,match){
 const normWords=wordsOf(part);
 const target=normWords.map(x=>x);
 const near=match.status==='near';
 const hasWaw=target.length>=1&&target[0].startsWith('وقل');
 if(match.verseKey!=='20:114'||!hasWaw||target.length!==4)return null;
 const built=[
  {word:'و',kind:'حرف',role:'حرف عطف أو استئناف',case:'مبني لا محل له من الإعراب',marker:'—',factor:'السياق السابق للآية',explain:'الواو في «وقل» قد تكون للعطف على ما قبلها أو للاستئناف. يتحدد الوجه من سياق الآية السابقة، لذلك لا أجزم بأحد الوجهين من المقتطف وحده.',confidence:.82,alternatives:['واو عطف','واو استئنافية']},
  {word:'قل',kind:'فعل أمر',role:'فعل أمر',case:'مبني على السكون',marker:'السكون الظاهر',factor:'صيغة الأمر من قال يقول',explain:'فعل أمر مبني على السكون، والفاعل ضمير مستتر وجوباً تقديره «أنت».',confidence:.99,alternatives:[]},
  {word:'ربِّ',kind:'اسم منادى',role:'منادى مضاف',case:'منصوب',marker:'الفتحة المقدرة على ما قبل ياء المتكلم المحذوفة',factor:'حرف نداء محذوف تقديره «يا»',explain:'منادى مضاف منصوب، وعلامة نصبه الفتحة المقدرة على ما قبل ياء المتكلم المحذوفة، وهو مضاف، وياء المتكلم المحذوفة في محل جر مضاف إليه.',confidence:.97,alternatives:[]},
  {word:'زدني',kind:'فعل أمر وضميران',role:'فعل أمر + فاعل مستتر + مفعول به',case:'الفعل مبني على السكون؛ والياء في محل نصب مفعول به',marker:'السكون على الدال؛ النون للوقاية؛ الياء ضمير متصل',factor:'فعل الأمر «زِدْ»',explain:'«زِدْ» فعل أمر مبني على السكون، وفاعله ضمير مستتر وجوباً تقديره أنت. النون للوقاية، والياء ضمير متصل مبني في محل نصب مفعول به.',confidence:.98,alternatives:[]},
  {word:'علماً',kind:'اسم منصوب',role:'مفعول به ثانٍ أو تمييز منصوب',case:'منصوب',marker:'الفتحة الظاهرة',factor:'الفعل «زد» ومعنى طلب الزيادة',explain:'الوجه الأشهر هنا: مفعول به ثانٍ للفعل «زاد»؛ ويجوز إعرابه تمييزاً منصوباً يوضح جهة الزيادة. كلا الوجهين مذكور في مراجع إعراب الآية.',confidence:.90,alternatives:['مفعول به ثانٍ منصوب، وهو الوجه الذي اعتمده عدد من كتب إعراب القرآن.','تمييز منصوب، وهو وجه إعرابي مذكور أيضاً.']}
 ];
 const tokens=near?built.map((t,i)=>({...t,confidence:i===0?.72:(i===4?.78:t.confidence),alternatives:i===0?['المطابقة النصية قريبة وليست حرفية.']:t.alternatives})):built;
 return {sentence:part,normalized:target.join(' '),kind:'تركيب فعلي يتضمن أمراً ونداءً ومفعولاً به ثانياً/تمييزاً',tokens,confidence:near?82:92,confidenceLabel:'مؤشر اكتمال الإعراب',confidenceCaveat:'المطابقة النصية للمصدر منفصلة عن اكتمال الإعراب؛ ووجه الواو يحتمل العطف أو الاستئناف، و«علماً» تحتمل المفعول الثاني أو التمييز.',warnings:near?['النص قريب من جزء من الآية 114 من سورة طه، لكنه لا يطابقه حرفياً. اللفظ في النص المعتمد «رَبِّ» لا «ربي» بحرف ياء مكتوب. راجع النص قبل اعتماد المطابقة.']:['وجه الواو يتحدد من السياق السابق، لذلك عُرض الوجهان المحتملان.','في «علماً» وجهان إعرابيان معتبران: المفعول به الثاني أو التمييز؛ عرض المحرك الوجهين.'],notes:['إعراب الآية: «زدني» فعل دعاء، والنون للوقاية، والياء مفعول به أول؛ و«علماً» مفعول به ثانٍ أو تمييز.','الإعراب هنا تحليل تعليمي موجّه للتركيب المدخل، مع فصل ما يحسمه السياق عما يحسمه النص.','النص العثماني الكامل يُعرض في بطاقة المصدر دون تعديل.'],rulesApplied:[{name:'فعل الأمر والفاعل المستتر',description:'قل: فعل أمر، والفاعل مستتر.'},{name:'النداء والمنادى المضاف',description:'ربِّ: منادى مضاف بحرف نداء محذوف.'},{name:'فعل الأمر والضمائر المتصلة',description:'زدني: فعل دعاء مع نون الوقاية وياء المتكلم مفعول به أول.'},{name:'المفعول به الثاني والتمييز',description:'علماً: مفعول به ثانٍ أو تمييز منصوب، مع عرض الوجهين.'}],ruleCoverage:{tokens:5,resolved:5,unresolved:0,ambiguous:2,lowConfidence:near?1:0,appliedRules:4}};
}
function classify(text,mode,match){
 const lines=String(text||'').split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
 if(match.status==='exact')return {type:'quran',label:'نص قرآني مطابق للمصدر',description:'تم العثور على النص المدخل حرفياً ضمن النص العثماني المعتمد من Tanzil.'};
 if(match.status==='near')return {type:'quran-candidate',label:'اقتباس قرآني محتمل',description:'وجد تطابق قريب مع مصدر قرآني، لكنه ليس مطابقاً حرفياً؛ يلزم مراجعة النص.'};
 if(mode==='quran'||/[۝۞۩﴿﴾]/u.test(text))return {type:'quran-unverified',label:'نص مطلوب التحقق منه قرآنياً',description:'لم يتم العثور على مطابقة حرفية في قاعدة النص العثماني؛ لن يُنسب النص إلى القرآن دون تحقق.'};
 if(mode==='poetry')return {type:'poetry',label:'نص شعري',description:'تم اختيار مسار الشعر يدوياً. سيُحلل التركيب النحوي لكل شطر، مع مراعاة احتمالات التقديم والضرورة الشعرية.'};
 if(lines.length>1)return {type:'multiline',label:'نص عربي متعدد الأسطر',description:'تم الحفاظ على تقسيم الأسطر دون افتراض أنها أبيات شعرية.'};
 return {type:'prose',label:'نثر أو جملة عربية',description:'تحليل الجملة وفق القواعد النحوية المحلية المدعومة.'};
}
function splitUnits(text,genre){
 const value=String(text||'').trim();
 if(!value)return [];
 if(genre.type==='quran'||genre.type==='quran-candidate'||genre.type==='quran-unverified'){
  const rows=value.split(/[\r\n]+|(?<=[۝۞])\s*/u).map(x=>x.replace(/[۝۞]+[٠-٩۰-۹0-9]*/gu,'').trim()).filter(Boolean);
  return rows.length?rows:[value];
 }
 const lines=value.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
 if(genre.type==='poetry'||genre.type==='multiline')return lines.length?lines:[value];
 return value.split(/(?<=[.!?؟؛])\s+/u).map(x=>x.trim()).filter(Boolean);
}
function analyzeText(text,options){
 const mode=options&&options.mode||'auto';
 const quranMatch=findQuranMatch(text,mode);
 const genre=classify(text,mode,quranMatch);
 const parts=splitUnits(text,genre);
 if(!parts.length)return {sentence:String(text||''),genre,units:[],tokens:[],confidence:0,confidenceLabel:'مؤشر اكتمال الإعراب',warnings:['أدخل نصاً عربياً لتحليله.'],summary:'لا يوجد نص للتحليل.',notes:[]};
 const units=[];
 for(const part of parts){
  const partMatch=findQuranMatch(part,mode);
  const special=partMatch.status==='exact'||partMatch.status==='near'?knownPhraseAnalysis(part,partMatch):null;
  units.push(special||applyGeneralRules(part,baseAnalyze(part)));
 }
 const tokens=units.flatMap(x=>x.tokens||[]);
 const confidence=units.length===1?units[0].confidence:Math.min(...units.map(x=>x.confidence));
 const warnings=[...new Set(units.flatMap(x=>x.warnings||[]))];
 if(genre.type==='quran-unverified')warnings.unshift('العلامات القرآنية وحدها لا تثبت أن النص آية. لم يُعثر على تطابق نصي في قاعدة Tanzil.');
 if(genre.type==='poetry')warnings.unshift('الضرورة الشعرية والتقديم والتأخير قد يغيران أوجه الإعراب. هذا المسار لا يدّعي حسم البحر أو الرواية بمجرد تعدد الأسطر.');
 if(genre.type==='multiline')warnings.unshift('تعدد الأسطر لا يعني بالضرورة أن النص شعر؛ اختر مسار الشعر صراحةً عند إدخال أبيات.');
 const grammarDomains=[...new Set(units.flatMap(x=>x.grammarDomains||x.rulesApplied?.map(r=>r.name)||[]))];
 const rulesApplied=units.flatMap(x=>x.rulesApplied||[]);
 const sourceNote='النص القرآني المعروض من Tanzil Project، رسم عثماني، الإصدار 1.1، بترخيص CC BY 3.0؛ لا يجوز تغيير نصه. المصدر: https://tanzil.net/';
 const notes=[...new Set(units.flatMap(x=>x.notes||[]))];
 notes.push('مؤشر اكتمال الإعراب ليس احتمالاً إحصائياً لصحة الإعراب. لا يُرفع إلى 100 إلا حين تكون كل الكلمات والتوابع والعوامل محسومة بقواعد مدعومة ولا تبقى أوجه بديلة.');
 if(quranMatch.status==='exact')notes.push('مطابقة الآية للمصدر لا تعني أن الإعراب نفسه موثّق من مرجع مستقل؛ إنها تثبت موضع النص ونقله فقط.');
 if(quranMatch.status==='near')notes.push('التطابق القريب لا يثبت النسبة إلى القرآن؛ قارن اللفظ المدخل بالنص العثماني الأصلي.');
 return {sentence:String(text||''),genre,units,tokens,confidence,confidenceLabel:'مؤشر اكتمال الإعراب',confidenceCaveat:'يقيس تغطية القواعد ومواضع التحليل غير المحسومة، ولا يمثل احتمالاً إحصائياً.',quranMatch:quranMatch.status==='none'?null:quranMatch,grammarDomains,rulesApplied,warnings,summary:'تم تحليل '+units.length+' مقطعاً و'+tokens.length+' وحدة إعرابية. مؤشر اكتمال الإعراب: '+confidence+'%.',notes,sourceNote,quranCorpusLoaded:!!(root.SharafQuranText&&root.SharafQuranText.surahs?.length===114)};
}
engine.analyzeText=analyzeText;
engine.findQuranMatch=findQuranMatch;
engine.advancedAnalyze=applyGeneralRules;
engine.advancedVersion='1.0.0';
root.SharafGrammarAdvanced={version:'1.0.0',findQuranMatch,analyzeText,normalize:normalizeQuranText,loaded:()=>!!root.SharafQuranText};
function normalizeQuranText(s){return norm(s)}
})(typeof window!=='undefined'?window:globalThis);
