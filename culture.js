(()=>{
'use strict';
const data=window.SharafCultureCurriculum;
if(!data)return;
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const tracks={dialects:{root:'dialectPage',title:'اللهجات الأمريكية',subtitle:'افهم الكلام الأمريكي كما يُقال فعلاً: الاختصارات والنطق والاختلافات الإقليمية وAfrican American English بوصفها تنوعاً لغوياً له قواعده.'},music:{root:'musicPage',title:'مختبر ترجمة الأغاني',subtitle:'من الكلاسيكيات إلى أحدث البوب والراب: تحليل المعنى والصورة والنبرة واللغة العامية من دون نسخ كلمات الأعمال المحمية.'},cinema:{root:'cinemaPage',title:'مختبر ترجمة الأفلام والمسلسلات',subtitle:'تدرب على ترجمة الحوار الكلاسيكي والحديث، والسخرية والدراما والكوميديا واللهجات والترجمة النصية.'}};
let stack=[];
try{stack=JSON.parse(sessionStorage.getItem('sharaf-culture-stack')||'[]')}catch{stack=[]}
const saveStack=()=>{try{sessionStorage.setItem('sharaf-culture-stack',JSON.stringify(stack.slice(-40)))}catch{}};
const getTrack=id=>id==='dialects'?data.tracks.dialects.lessons:id==='music'?data.musicLessons:data.cinemaLessons;
const meta=(track,item)=>track==='dialects'?item.region+' · '+item.kind:track==='music'?item.artist+' · '+item.year+' · '+item.languageName+' · '+item.origin:item.director+' · '+item.year+' · '+item.genre;
const snapshot=()=>{const view=document.querySelector('.view.active')?.id?.replace('view-','')||'home';const page=tracks[view]?$(tracks[view].root):null;return{view,detail:page?.dataset.openLesson||null,scroll:window.scrollY}};
function persistHistory(){saveStack()}
function pushStateSnapshot(){stack.push(snapshot());if(stack.length>40)stack.shift();persistHistory();try{history.pushState({sharafCulture:true},'',location.pathname+location.search+'#'+(stack.at(-1)?.view||'home'))}catch{}}
function activate(view){document.querySelectorAll('.view').forEach(v=>v.classList.toggle('active',v.id==='view-'+view));document.querySelectorAll('[data-nav]').forEach(b=>b.classList.toggle('active',b.dataset.nav===view));window.scrollTo(0,0);if(tracks[view])renderTrack(view); }
function restore(s){if(!s)return;activate(s.view);if(tracks[s.view]){const root=$(tracks[s.view].root);root.dataset.openLesson='';$(tracks[s.view].root.replace('Page','Browser')).classList.remove('hidden');$(tracks[s.view].root.replace('Page','Detail')).classList.add('hidden');if(s.detail)openLesson(s.view,s.detail,false)}requestAnimationFrame(()=>window.scrollTo(0,s.scroll||0))}
function goBack(){if(stack.length){if(history.state?.sharafCulture){history.back()}else{const s=stack.pop();persistHistory();restore(s)}}else if(document.querySelector('.view.active')?.id!=='view-home'){activate('home')}else{showToast('أنت في الصفحة الرئيسية الآن')}}
function showToast(message){let t=$('toast');if(t){t.textContent=message;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),1700)}}
function renderShell(track){
const t=tracks[track],root=$(t.root);if(root.dataset.ready==='1')return;
root.innerHTML='<div class="culture-header"><button class="secondary-btn culture-back-list" data-culture-back>← العودة إلى الصفحة السابقة</button><div class="culture-crumb" id="'+track+'Crumb">الرئيسية ← '+esc(t.title)+'</div><div class="culture-heading"><span class="eyebrow">SHARAF AL-ALSUN · ADVANCED LAB</span><h1>'+esc(t.title)+'</h1><p>'+esc(t.subtitle)+'</p></div><div class="culture-stats" id="'+track+'Stats"></div></div><div class="culture-browser" id="'+track+'Browser"><div class="culture-tools"><label>بحث شامل<input id="'+track+'Search" type="search" placeholder="ابحث عن تعبير أو عمل أو معنى..."></label><label>التصنيف<select id="'+track+'Filter"><option value="all">كل التصنيفات</option></select></label><label>ترتيب العرض<select id="'+track+'Sort"><option value="new">الأحدث أولاً</option><option value="old">الأقدم أولاً</option><option value="az">أبجدي</option></select></label></div><div class="culture-results-head"><span id="'+track+'Count"></span><span>اضغط على البطاقة لفتح الدرس الكامل</span></div><div class="culture-grid" id="'+track+'Grid"></div></div><div class="culture-detail hidden" id="'+track+'Detail"></div>';
root.dataset.ready='1';
const filter=$(track+'Filter');let options=[];
if(track==='dialects')options=[['everyday','الإنجليزية الأمريكية اليومية'],['regional','اللهجات الإقليمية'],['aae','African American English']];
else if(track==='music'){options=[...new Set(getTrack(track).map(x=>x.era))].map(x=>[x,x]);const languages=[...new Map(getTrack(track).map(x=>[x.languageCode,x.languageName])).entries()];options.push(...languages.map(([code,name])=>['lang:'+code,'اللغة: '+name]));}
else options=[...new Set(getTrack(track).map(x=>x.era))].map(x=>[x,x]);
filter.innerHTML+=[...options].map(([v,l])=>'<option value="'+esc(v)+'">'+esc(l)+'</option>').join('');
$(track+'Search').addEventListener('input',()=>renderCards(track));
filter.addEventListener('change',()=>renderCards(track));
$(track+'Sort').addEventListener('change',()=>renderCards(track));
}
function renderTrack(track){renderShell(track);renderCards(track)}
function renderCards(track){
const items=getTrack(track),q=$(track+'Search').value.trim().toLocaleLowerCase(),f=$(track+'Filter').value,sort=$(track+'Sort').value;
const list=items.filter(x=>{
const text=[x.form,x.standard,x.ar,x.example,x.exampleAr,x.title,x.artist,x.director,x.genre,x.context,x.grammar,x.culture,x.region,x.era].filter(Boolean).join(' ').toLocaleLowerCase();
const group=track==='dialects'?x.track:x.era;
const matchesFilter=f==='all'||(f.startsWith('lang:')?track==='music'&&x.languageCode===f.slice(5):group===f);
return matchesFilter&&(!q||text.includes(q));
});
if(sort==='new')list.sort((a,b)=>(b.year||0)-(a.year||0));
if(sort==='old')list.sort((a,b)=>(a.year||0)-(b.year||0));
if(sort==='az')list.sort((a,b)=>(a.form||a.title).localeCompare(b.form||b.title));
$(track+'Count').textContent='يعرض '+list.length+' من '+items.length+' درساً';
$(track+'Stats').innerHTML='<span><b>'+items.length+'</b><small>درس متاح</small></span><span><b>'+new Set(items.map(x=>x.era||x.track)).size+'</b><small>مسار فرعي</small></span><span><b>5×</b><small>لغات المنصة</small></span>';
$(track+'Grid').innerHTML=list.map(x=>{
const title=track==='dialects'?x.form:x.title;
const sub=track==='dialects'?x.standard+' · '+x.ar:track==='music'?x.artist+' · '+x.year+' · '+x.languageName+' · '+x.origin:x.director+' · '+x.year;
const tag=track==='dialects'?x.kind:track==='music'?x.genre:x.genre;
const description=track==='dialects'?x.context:x.context;
return'<button class="culture-card" data-culture-open="'+esc(x.id)+'" data-track="'+track+'"><span class="culture-card-tag">'+esc(tag)+'</span><b dir="auto">'+esc(title)+'</b><span class="culture-card-sub">'+esc(sub)+'</span><p>'+esc(description)+'</p><span class="culture-card-more">افتح الدرس الكامل ←</span></button>'
}).join('')||'<div class="culture-empty">لا توجد نتائج مطابقة. جرّب كلمة أخرى أو غيّر التصنيف.</div>';
}
function detailsFor(track,item){
if(track==='dialects')return[
['المعنى الحرفي / القياسي',item.standard],['المعنى الطبيعي بالعربية',item.ar],['التركيب والقواعد',item.grammar],['النطق والاستماع',item.pronunciation],['متى وأين تستخدمه؟',item.usage],['السياق الاجتماعي والثقافي',item.caution],['بدائل أقرب للإنجليزية القياسية',item.alternatives.join(' · ')]
];
return[
['المعنى الحرفي للتدريب',item.literal],['المعنى المقصود والترجمة الطبيعية',item.natural],['التركيب اللغوي',item.grammar],['السياق الثقافي والأسلوبي',item.culture],['اختيارات ترجمة بديلة',item.alternatives.join(' · ')],['ملاحظة الترجمة النصية',item.detail?.subtitleStrategy||item.detail?.subtitle||'اختصر ما تسمح به الصورة مع عدم إسقاط معلومة أو نبرة مؤثرة.']
];
}
function openLesson(track,id,addHistory=true){
const item=getTrack(track).find(x=>x.id===id);if(!item)return;
if(addHistory)pushStateSnapshot();
const root=$(tracks[track].root),browser=$(track+'Browser'),detail=$(track+'Detail');
root.dataset.openLesson=id;browser.classList.add('hidden');detail.classList.remove('hidden');
const title=track==='dialects'?item.form:item.title,sub=meta(track,item),sentence=item.example;
const terms=item.terms||[];
const lead=track==='dialects'?'<div class="culture-original"><small>التعبير كما تسمعه</small><h2 dir="ltr">'+esc(item.form)+'</h2><p><b>الإنجليزية القياسية:</b> '+esc(item.standard)+'</p><p class="culture-translation">'+esc(item.ar)+'</p></div>':'<div class="culture-work"><small>'+(track==='music'?'الأغنية · بيانات العمل':'الفيلم أو المسلسل · بيانات العمل')+'</small><h2 dir="auto">'+esc(item.title)+'</h2><p>'+esc(sub)+'</p><p>'+esc(item.context)+'</p><div class="culture-credit-note">'+esc(item.sourceNote)+'</div></div>';
const parts=detailsFor(track,item).map(([h,v])=>'<section class="culture-explain"><h3>'+esc(h)+'</h3><p>'+esc(v)+'</p></section>').join('');
const tokens=terms.length?'<section class="culture-stage"><h3>تفكيك الكلمات والتراكيب</h3><div class="culture-token-grid">'+terms.map((x,i)=>'<div class="culture-token"><small>'+('0'+(i+1)).slice(-2)+' · '+esc(x.role)+'</small><b dir="auto">'+esc(x.word)+'</b><span>'+esc(x.meaning)+'</span></div>').join('')+'</div></section>':'';
const example='<section class="culture-stage"><div class="culture-stage-heading"><span class="eyebrow">EXAMPLE · ORIGINAL PRACTICE SENTENCE</span><h3>مثال تطبيقي أصلي بلغة العمل</h3></div><div class="culture-example" dir="auto">'+esc(sentence)+'</div><p class="culture-translation">'+esc(item.exampleAr||'')+'</p><div class="culture-audio"><span>استمع إلى المثال</span><div class="culture-audio-buttons"><button data-culture-speak="0.72" data-track="'+track+'" data-id="'+esc(id)+'">بطيء 0.72×</button><button data-culture-speak="1" data-track="'+track+'" data-id="'+esc(id)+'">طبيعي 1×</button><button data-culture-speak="1.18" data-track="'+track+'" data-id="'+esc(id)+'">سريع 1.18×</button></div></div></section>';
const quiz='<section class="culture-stage culture-practice"><h3>اختبر فهمك</h3><p>أي صياغة عربية تنقل المعنى الطبيعي للجملة؟</p><div class="culture-quiz-options"><button data-culture-answer="natural" data-id="'+esc(id)+'" data-track="'+track+'">'+esc(track==='dialects'?item.ar:item.natural)+'</button><button data-culture-answer="literal" data-id="'+esc(id)+'" data-track="'+track+'">'+esc(track==='dialects'?item.standard:item.literal)+'</button><button data-culture-answer="other" data-id="'+esc(id)+'" data-track="'+track+'">'+esc(track==='dialects'?'المعنى الحرفي للكلمات دون مراعاة السياق':'ترجمة حرفية لا تراعي السياق')+'</button></div><p class="culture-feedback" id="cultureFeedback"></p></section>';
const note=track==='dialects'?'<div class="culture-note"><b>تنبيه لغوي:</b> اللهجات ليست أخطاء عشوائية ولا تعكس هوية كل متحدث. تعلّمها للفهم والتواصل، واختر مستوى اللغة الملائم للموقف.</div>':'<div class="culture-note"><b>حقوق النشر:</b> عنوان العمل ومعلوماته للتعريف والدراسة. جملة التدريب من صياغة شرف الألسن وليست اقتباساً من الأغنية أو السيناريو. لا يتضمن هذا الدرس كلمات كاملة أو مشاهد نصية محمية.</div>';
const recording=track==='music'?'<section class="culture-stage culture-recording"><h3>التسجيل الأصلي بصوت الفنان</h3><p>افتح نتائج البحث عن التسجيل الأصلي. اختر القناة الرسمية أو جهة التوزيع المعتمدة؛ توفر التسجيلات يختلف حسب البلد والمنصة.</p><div class="culture-audio-buttons"><a class="secondary-btn" href="'+esc(item.recordingSearchUrl)+'" target="_blank" rel="noopener noreferrer">بحث في YouTube Music</a><a class="secondary-btn" href="'+esc(item.appleMusicSearchUrl)+'" target="_blank" rel="noopener noreferrer">بحث في Apple Music</a></div><small>هذه روابط بحث وليست روابط بث مباشر مؤكدة. لا تعرض المنصة كلمات الأغنية كاملة إلا عند توافر ترخيص.</small></section>':'';
detail.innerHTML='<div class="culture-detail-top"><button class="secondary-btn" data-culture-back>← رجوع إلى قائمة الدروس</button><div class="culture-breadcrumb">الرئيسية ← '+esc(tracks[track].title)+' ← '+esc(title)+'</div></div>'+lead+'<div class="culture-detail-meta">'+esc(track==='dialects'?item.region+' · '+item.kind:track==='music'?item.era+' · '+item.genre+' · '+item.languageName+' · '+item.origin:item.era+' · '+item.genre)+'</div>'+recording+example+tokens+'<div class="culture-analysis"><h3>الشرح التفصيلي</h3>'+parts+'</div>'+note+'<div class="culture-detail-actions"><button class="secondary-btn" data-culture-favorite="'+esc(id)+'" data-track="'+track+'">☆ حفظ الدرس</button><button class="primary-btn" data-nav="translation">انتقل إلى أكاديمية احترف الترجمة ←</button></div><div class="culture-sequence"><button class="secondary-btn" data-culture-neighbor="-1" data-track="'+track+'" data-id="'+esc(id)+'">الدرس السابق</button><button class="secondary-btn" data-culture-neighbor="1" data-track="'+track+'" data-id="'+esc(id)+'">الدرس التالي</button></div>';
const favs=favorites();if(favs.includes(track+':'+id))detail.querySelector('[data-culture-favorite]').textContent='★ محفوظ';
}
function favorites(){try{return JSON.parse(localStorage.getItem('sharaf-culture-favorites')||'[]')}catch{return[]}}
function speak(text,rate,locale='en-US'){
try{
 if(window.speechSynthesis&&window.SpeechSynthesisUtterance){speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang=locale;u.rate=rate;u.onerror=()=>showToast('تعذّر تشغيل الصوت. تحقق من صوت الإنجليزية في الجهاز.');speechSynthesis.speak(u);return}
 if(window.AndroidTTS?.speakWithRate){const s=AndroidTTS.speakWithRate(text,locale,rate);showToast(s==='ready'?'':s==='initializing'?'محرك النطق قيد التجهيز':'تعذّر تشغيل النطق');return}
 if(window.AndroidTTS){const s=AndroidTTS.speak(text,locale);showToast(s==='ready'?'':s==='initializing'?'محرك النطق قيد التجهيز':'يعمل النطق بالسرعة الافتراضية لهذا الجهاز');return}
 showToast('النطق غير متاح في هذا المتصفح');
}catch{showToast('تعذّر تشغيل النطق على هذا الجهاز')}
}
document.addEventListener('click',e=>{
const nav=e.target.closest('[data-nav]');
if(nav&&tracks[nav.dataset.nav]){const before=snapshot();if(before.view!==nav.dataset.nav){stack.push(before);persistHistory();try{history.pushState({sharafCulture:true},'',location.pathname+location.search+'#'+nav.dataset.nav)}catch{}}setTimeout(()=>renderTrack(nav.dataset.nav),0);return}
const open=e.target.closest('[data-culture-open]');if(open){openLesson(open.dataset.track,open.dataset.cultureOpen);return}
if(e.target.closest('[data-culture-back]')){goBack();return}
const speech=e.target.closest('[data-culture-speak]');if(speech){const item=getTrack(speech.dataset.track).find(x=>x.id===speech.dataset.id);if(item)speak(item.example,+speech.dataset.cultureSpeak,item.languageCode||'en-US');return}
const fav=e.target.closest('[data-culture-favorite]');if(fav){const key=fav.dataset.track+':'+fav.dataset.cultureFavorite;let a=favorites();a=a.includes(key)?a.filter(x=>x!==key):a.concat(key);try{localStorage.setItem('sharaf-culture-favorites',JSON.stringify(a))}catch{}fav.textContent=a.includes(key)?'★ محفوظ':'☆ حفظ الدرس';showToast(a.includes(key)?'تم حفظ الدرس':'أزيل الدرس من المحفوظات');return}
const answer=e.target.closest('[data-culture-answer]');if(answer){const item=getTrack(answer.dataset.track).find(x=>x.id===answer.dataset.id);const correct=answer.dataset.cultureAnswer==='natural';const box=$('cultureFeedback');box.textContent=correct?'إجابة موفقة. الترجمة الطبيعية تنقل المقصود مع مراعاة السياق.':'راجع الفرق بين المعنى الحرفي والمعنى المقصود، ثم اختر الصياغة التي تؤدي وظيفة الجملة في السياق.';answer.classList.add(correct?'correct':'incorrect');return}
const neighbor=e.target.closest('[data-culture-neighbor]');if(neighbor){const list=getTrack(neighbor.dataset.track),i=list.findIndex(x=>x.id===neighbor.dataset.id),next=list[i+(+neighbor.dataset.cultureNeighbor)];if(next)openLesson(neighbor.dataset.track,next.id);else showToast('وصلت إلى نهاية هذا المسار');return}
},false);
document.addEventListener('click',e=>{const n=e.target.closest('[data-nav]');if(!n)return;const current=snapshot();if(current.view!==n.dataset.nav){stack.push(current);if(stack.length>40)stack.shift();persistHistory();try{history.pushState({sharafCulture:true},'',location.pathname+location.search+'#'+n.dataset.nav)}catch{}}},true);
window.addEventListener('popstate',()=>{if(stack.length){const s=stack.pop();persistHistory();restore(s)}else if(location.hash&&tracks[location.hash.slice(1)])activate(location.hash.slice(1));else activate('home')});
for(const track of Object.keys(tracks))renderShell(track);
window.SharafCultureUI={version:data.version,counts:{dialects:data.tracks.dialects.lessons.length,music:data.musicLessons.length,cinema:data.cinemaLessons.length},openLesson,renderTrack,goBack};
})();