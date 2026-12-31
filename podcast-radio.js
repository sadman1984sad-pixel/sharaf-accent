/* Sharaf Al-Alsun 0.9.2 — in-app radio-style podcast library */
(()=>{'use strict';
const root=()=>document.getElementById('podcastContent'), W=window.SharafStoryWorldCurriculum, C=window.SharafExpandedCurriculum;
if(!W||!C)return;
const LANGS=['en','fr','tr','de','ar'],N={en:'الإنجليزية',fr:'الفرنسية',tr:'التركية',de:'الألمانية',ar:'العربية'},VOICE={en:'en-US',fr:'fr-FR',tr:'tr-TR',de:'de-DE',ar:'ar'};
let lang=document.getElementById('learningLanguage')?.value||'en',channel='dialogues',current=0,playing=false,utter=null,rate=1,radioStarted=false,dockDismissed=false;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const get=x=>typeof x==='string'?x:(x?.[lang]||x?.en||x?.ar||'');
const channels=[
{id:'dialogues',icon:'💬',name:'حوارات على الهواء',desc:'مواقف الحياة والعمل والسفر'},
{id:'stories',icon:'📖',name:'إذاعة القصص',desc:'قصص قصيرة ومغامرات مسموعة'},
{id:'culture',icon:'🌍',name:'نافذة ثقافية',desc:'لغة وثقافة ومفردات في سياق'},
{id:'language-en',icon:'🇺🇸',name:'إذاعة الإنجليزية',desc:'حلقات كاملة بالإنجليزية'},
{id:'language-fr',icon:'🇫🇷',name:'إذاعة الفرنسية',desc:'حلقات كاملة بالفرنسية'},
{id:'language-tr',icon:'🇹🇷',name:'إذاعة التركية',desc:'حلقات كاملة بالتركية'},
{id:'language-de',icon:'🇩🇪',name:'إذاعة الألمانية',desc:'حلقات كاملة بالألمانية'},
{id:'language-ar',icon:'🇸🇦',name:'إذاعة العربية',desc:'حلقات كاملة بالعربية'}
];
function dialogueEpisodes(){return Object.entries(C.dialogueExtensions||{}).map(([id,x])=>({id,title:({cafe:'يوم في المقهى',restaurant:'حوار في المطعم',street:'التنقل في المدينة',clinic:'موعد في العيادة',market:'التسوق الذكي',hotel:'الإقامة في الفندق',airport:'رحلة عبر المطار',bank:'في البنك',interview:'مقابلة عمل',university:'في الجامعة',neighbor:'جار جديد',support:'الدعم الفني',rental:'استئجار شقة',delivery:'التوصيل والطرود',school:'اجتماع المدرسة',conference:'مؤتمر مهني',community:'نشاط مجتمعي',library:'في المكتبة'})[id]||id,level:x.lines?.length>8?'B1–B2':'A2–B1',duration:Math.max(3,Math.round((x.lines?.length||6)*.45)),segments:(x.lines||[]).map(r=>({speaker:r[0],text:r[({ar:1,en:2,fr:3,tr:4,de:5}[lang])]||r[2],ar:r[1]}))}));}
function storyEpisodes(){return (W.stories||[]).map(s=>({id:s.id,title:get(s.title),level:s.level||'A2',duration:s.minutes||5,segments:(s.scenes||[]).map((z,i)=>({speaker:'المشهد '+(i+1),text:get(z.text),ar:get(z.text?.ar||z.text)}))}));}
function cultureEpisodes(){return (W.history||[]).map((s,i)=>({id:'culture-'+i,title:get(s.title),level:'B1–C1',duration:6,segments:[{speaker:'مقدمة الحلقة',text:get(s.summary),ar:get(s.summary?.ar||s.summary)},{speaker:'معلومة لغوية',text:get(s.note),ar:get(s.note?.ar||s.note)},{speaker:'حقيقة تاريخية',text:get(s.fact),ar:get(s.fact?.ar||s.fact)}]}));}
function episodes(){if(channel==='dialogues')return dialogueEpisodes();if(channel==='stories')return storyEpisodes();if(channel==='culture')return cultureEpisodes();if(channel.startsWith('language-'))return [...dialogueEpisodes(),...storyEpisodes(),...cultureEpisodes()];return dialogueEpisodes();}
function episode(){return episodes()[current]||episodes()[0]}
function transcript(e){return (e?.segments||[]).map((s,i)=>'<article class="radio-transcript-line" data-radio-line="'+i+'"><small>'+esc(s.speaker||('الفقرة '+(i+1)))+'</small><p lang="'+lang+'" dir="auto">'+esc(s.text)+'</p><details><summary>النص والترجمة العربية</summary><p dir="rtl">'+esc(s.ar||s.text)+'</p></details><button data-radio-say="'+i+'" class="radio-text-play">🔊 استمع إلى هذه الفقرة</button></article>').join('')}
function render(){
const r=root();if(!r)return;const list=episodes(),e=episode();
r.innerHTML='<div class="page-heading"><span class="eyebrow">SHARAF RADIO · IN-APP PODCAST</span><h1>بودكاست شرف — إذاعتك التعليمية</h1><p>قنوات وحلقات تعليمية تعمل داخل التطبيق، مع النص والترجمة أثناء الاستماع.</p></div><div class="radio-language"><label>لغة البث <select id="radioLang">'+LANGS.map(k=>'<option value="'+k+'" '+(k===lang?'selected':'')+'>'+N[k]+'</option>').join('')+'</select></label><span class="radio-live">● بث تعليمي داخلي</span></div><div class="radio-channels">'+channels.map(x=>'<button data-radio-channel="'+x.id+'" class="'+(x.id===channel?'active':'')+'"><span>'+x.icon+'</span><b>'+x.name+'</b><small>'+x.desc+'</small></button>').join('')+'</div><div class="radio-layout"><section class="radio-episodes panel"><div class="radio-section-head"><h2>قائمة الحلقات</h2><span>'+list.length+' حلقة</span></div>'+list.map((x,i)=>'<button class="radio-episode '+(i===current?'active':'')+'" data-radio-episode="'+i+'"><span class="radio-episode-icon">🎧</span><span><b>'+esc(x.title)+'</b><small>'+esc(x.level)+' · '+x.duration+' دقائق · '+x.segments.length+' فقرات</small></span><span>▶</span></button>').join('')+'</section><section class="radio-now panel"><div class="radio-cover"><span>🎙️</span><small>SHARAF RADIO</small><b>'+esc(e?.title||'اختر حلقة')+'</b></div><div class="radio-meta"><span>'+esc(e?.level||'')+'</span><span>'+((e?.duration)||0)+' دقائق تقريباً</span><span>'+((e?.segments)||[]).length+' فقرات</span></div><div class="radio-controls"><button data-radio-prev aria-label="السابق">⏮</button><button class="radio-main-play" data-radio-play>'+(playing?'Ⅱ':'▶')+'</button><button data-radio-next aria-label="التالي">⏭</button><button data-radio-stop aria-label="إيقاف">■</button></div><label class="radio-speed">سرعة القراءة <select id="radioRate"><option value="0.8">0.8×</option><option value="1" selected>1×</option><option value="1.15">1.15×</option><option value="1.3">1.3×</option></select></label><p class="radio-hint">يُقرأ المحتوى بصوت الجهاز؛ لا يتم فتح مواقع أو تطبيقات خارجية.</p></section></div><section class="radio-transcript panel"><div class="radio-section-head"><div><h2>نص الحلقة والتعلّم أثناء الاستماع</h2><span>اللغة: '+N[lang]+'</span></div><button class="secondary-btn radio-transcript-toggle" type="button" data-radio-transcript-toggle aria-expanded="true">إخفاء النص</button></div><div id="radioTranscriptBody">'+transcript(e)+'</div>'+'</section>';
}
function highlightSegment(index){document.querySelectorAll('[data-radio-line]').forEach((node,i)=>{const active=i===index;node.classList.toggle('is-speaking',active);if(active){node.setAttribute('aria-current','true');node.scrollIntoView?.({block:'nearest',behavior:'smooth'})}else node.removeAttribute('aria-current')})}
function say(text,append=false,segmentIndex=-1){
dockDismissed=false;radioStarted=true;
if(window.speechSynthesis&&window.SpeechSynthesisUtterance){if(!append)speechSynthesis.cancel();utter=new SpeechSynthesisUtterance(text);utter.lang=VOICE[lang];utter.rate=rate;utter.onend=()=>{if(append)nextSegment();else{playing=false;updateDock()}};utter.onerror=()=>{playing=false;updateDock()};speechSynthesis.speak(utter);playing=true;updateDock();return true}
try{if(segmentIndex>=0&&window.AndroidTTS?.speakRadioSegment){const status=window.AndroidTTS.speakRadioSegment(text,VOICE[lang],rate,segmentIndex);if(status==='ready'){playing=true;updateDock();return true}if(status==='initializing')toast('جارٍ تجهيز الصوت على الهاتف…')}else if(window.AndroidTTS){const status=window.AndroidTTS.speakWithRate(text,VOICE[lang],rate);if(status==='ready'){playing=true;updateDock();return true}}}catch{}return false;
}
let segmentAt=0,queue=[];
function play(){const e=episode();if(!e)return;dockDismissed=false;radioStarted=true;segmentAt=0;queue=e.segments||[];if(!queue.length)return;playing=true;playSegment()}
function playSegment(){if(segmentAt>=queue.length){playing=false;highlightSegment(-1);updateDock();return}const index=segmentAt++;highlightSegment(index);if(!say(queue[index].text,true,index)){playing=false;updateDock()}}
function nextSegment(){if(segmentAt<queue.length)playSegment();else{playing=false;highlightSegment(-1);updateDock()}}
window.SharafRadioNativeDone=index=>{if(!Number.isInteger(index))return;if(queue.length&&playing&&index===segmentAt-1)nextSegment();else if(!queue.length){playing=false;updateDock()}};
window.SharafRadioNativeError=()=>{playing=false;queue=[];highlightSegment(-1);updateDock();toast('تعذّر إكمال المقطع الصوتي. تحقق من صوت اللغة المثبّت في الهاتف.')};
function stop(){if(window.speechSynthesis)speechSynthesis.cancel();try{if(window.AndroidTTS)window.AndroidTTS.stop()}catch{}playing=false;radioStarted=false;segmentAt=0;queue=[];highlightSegment(-1);updateDock()}
function updateDock(){const d=document.getElementById('radioDock');if(d){const hidden=!radioStarted||dockDismissed;d.hidden=hidden;d.setAttribute('aria-hidden',String(hidden));d.style.pointerEvents=hidden?'none':''}const b=document.getElementById('radioDockPlay');if(b)b.textContent=playing?'Ⅱ':'▶';const t=document.getElementById('radioDockTitle');if(t)t.textContent=episode()?.title||'بودكاست شرف'}
function dock(){let d=document.getElementById('radioDock');if(!d){d=document.createElement('aside');d.id='radioDock';d.className='radio-dock';d.hidden=true;d.innerHTML='<span class="radio-dock-grip" aria-hidden="true">⠿</span><b id="radioDockTitle">بودكاست شرف</b><button id="radioDockPlay" aria-label="تشغيل أو إيقاف مؤقت">▶</button><button id="radioDockStop" aria-label="إيقاف">■</button><button id="radioDockClose" aria-label="إخفاء المشغل" title="إخفاء المشغل">×</button>';document.body.appendChild(d);
const closeButton=d.querySelector('#radioDockClose');if(closeButton)closeButton.type='button'
d.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='radioDockPlay'){dockDismissed=false;if(playing){if(window.speechSynthesis){speechSynthesis.pause();playing=false;updateDock()}else stop()}else if(window.speechSynthesis&&speechSynthesis.paused){speechSynthesis.resume();playing=true;radioStarted=true;updateDock()}else play()}if(b.id==='radioDockStop')stop()});
let drag=null;d.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;const r=d.getBoundingClientRect();drag={x:e.clientX-r.left,y:e.clientY-r.top};d.setPointerCapture?.(e.pointerId);d.classList.add('dragging')});
d.addEventListener('pointermove',e=>{if(!drag)return;const x=Math.max(6,Math.min(window.innerWidth-d.offsetWidth-6,e.clientX-drag.x));const y=Math.max(6,Math.min(window.innerHeight-d.offsetHeight-90,e.clientY-drag.y));d.style.left=x+'px';d.style.top=y+'px';d.style.right='auto';d.style.bottom='auto';d.style.margin='0'});
const end=()=>{drag=null;d.classList.remove('dragging')};d.addEventListener('pointerup',end);d.addEventListener('pointercancel',end);
}}
function dismissDock(){stop();dockDismissed=true;const d=document.getElementById('radioDock');if(d){d.hidden=true;d.setAttribute('aria-hidden','true');d.style.pointerEvents='none'}updateDock()}
function handleDockClose(e){const close=e.target?.closest?.('#radioDockClose');if(!close)return;if(e.type==='pointerup'&&e.pointerType==='mouse')return;if(e.type==='click'&&dockDismissed)return;e.preventDefault();e.stopPropagation();dismissDock()}
document.addEventListener('pointerup',handleDockClose,true);
document.addEventListener('click',handleDockClose,true);
function podcastState(){return {sharafPodcast:true,channel,current,lang};}
function pushPodcastState(){try{history.pushState(podcastState(),'','#podcast-'+encodeURIComponent(channel)+'-'+current)}catch{}}
function restorePodcastState(state){if(!state?.sharafPodcast)return;stop();channel=channels.some(x=>x.id===state.channel)?state.channel:'dialogues';lang=LANGS.includes(state.lang)?state.lang:'en';current=Math.max(0,Math.min(Number(state.current)||0,episodes().length-1));render();updateDock()}
function setEpisode(i){stop();current=Math.max(0,Math.min(i,episodes().length-1));pushPodcastState();render();updateDock()}
window.addEventListener('popstate',e=>{if(e.state?.sharafPodcast){restorePodcastState(e.state);return}if(document.getElementById('view-podcast')?.classList.contains('active')){stop();dockDismissed=true;updateDock();}});

document.addEventListener('click',e=>{
const nav=e.target.closest('[data-nav="podcast"]');if(nav)setTimeout(()=>{dockDismissed=false;current=0;render();dock();updateDock()},40);
const ch=e.target.closest('[data-radio-channel]');if(ch){stop();channel=ch.dataset.radioChannel;if(channel.startsWith('language-')){lang=channel.slice(9);const sel=document.getElementById('radioLang');if(sel)sel.value=lang}current=0;pushPodcastState();render()}
const ep=e.target.closest('[data-radio-episode]');if(ep)setEpisode(+ep.dataset.radioEpisode);
if(e.target.closest('[data-radio-play]')){if(playing){if(window.speechSynthesis){speechSynthesis.pause();playing=false;updateDock()}else stop()}else if(window.speechSynthesis&&speechSynthesis.paused){speechSynthesis.resume();playing=true;radioStarted=true;updateDock()}else play()}
if(e.target.closest('[data-radio-stop]'))stop();
if(e.target.closest('[data-radio-next]'))setEpisode((current+1)%episodes().length);
if(e.target.closest('[data-radio-prev]'))setEpisode((current-1+episodes().length)%episodes().length);
const transcriptToggle=e.target.closest('[data-radio-transcript-toggle]');if(transcriptToggle){const body=document.getElementById('radioTranscriptBody');if(body){const hidden=body.hidden=!body.hidden;transcriptToggle.setAttribute('aria-expanded',String(!hidden));transcriptToggle.textContent=hidden?'إظهار النص':'إخفاء النص'}}
const line=e.target.closest('[data-radio-say]');if(line){const index=+line.dataset.radioSay,s=episode().segments[index];stop();highlightSegment(index);say(s.text,false,index)}
});
document.addEventListener('change',e=>{if(e.target.id==='radioLang'){stop();lang=e.target.value;if(channel.startsWith('language-'))channel='language-'+lang;current=0;render()}if(e.target.id==='radioRate')rate=+e.target.value});
dock();render();try{history.replaceState(podcastState(),'',location.href)}catch{}
window.SharafRadio={render,stop,setLanguage(next){if(LANGS.includes(next)&&next!==lang){stop();lang=next;if(channel.startsWith('language-'))channel='language-'+lang;const sel=document.getElementById('radioLang');if(sel)sel.value=lang;}},getCounts:()=>({channels:channels.length,episodes:dialogueEpisodes().length+storyEpisodes().length+cultureEpisodes().length})};
})();
