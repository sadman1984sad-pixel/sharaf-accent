/* Sharaf Al-Alsun Arabic Grammar Engine 1.1 — Quran-aware text modes. */
(function(root){
'use strict';
const engine=root.SharafGrammarEngine;if(!engine)return;
const baseAnalyzeText=engine.analyzeText;
const marks=/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/gu;
const normalizeQuran=s=>String(s||'').normalize('NFC').replace(marks,'').replace(/[إأآٱ]/g,'ا').replace(/ى/g,'ي').replace(/[۞۩۝﴿﴾]/g,' ').replace(/[،؛:,.!?؟ـ]/g,' ').replace(/\s+/g,' ').trim();
const knownQuran=[
'بسم الله الرحمن الرحيم','الحمد لله رب العالمين','الرحمن الرحيم مالك يوم الدين','اياك نعبد واياك نستعين','اهدنا الصراط المستقيم',
'قل هو الله احد الله الصمد','لم يلد ولم يولد ولم يكن له كفوا احد','قل اعوذ برب الفلق من شر ما خلق',
'قل اعوذ برب الناس ملك الناس اله الناس','الله لا اله الا هو الحي القيوم','شهد الله انه لا اله الا هو والملائكة واولو العلم',
'ان الله غفور رحيم','ان الله على كل شيء قدير','والعصر ان الانسان لفي خسر','اقرا باسم ربك الذي خلق',
'يا ايها الذين امنوا اتقوا الله','وقل رب زدني علما','لا يكلف الله نفسا الا وسعها','ان مع العسر يسرا',
'فاذكروني اذكركم واشكروا لي ولا تكفرون','هو الله الذي لا اله الا هو عالم الغيب والشهادة',
'ومن يتق الله يجعل له مخرجا','ربنا اتنا في الدنيا حسنة وفي الاخرة حسنة','كل نفس ذائقة الموت',
'يا ايها الناس انا خلقناكم من ذكر وانثى','ان الله يأمر بالعدل والاحسان','قل اللهم مالك الملك تؤتي الملك من تشاء',
'الحمد لله الذي انزل على عبده الكتاب'
].map(normalizeQuran);
function detectUnmarkedQuran(text){
 const n=normalizeQuran(text);
 return knownQuran.some(p=>p.length>=12&&(n===p||n.includes(p)||(p.includes(n)&&n.length>=18)));
}
function splitUnits(text,type){
 const value=String(text||'').trim();if(!value)return [];
 if(type==='quran')return value.replace(/([۝۞][٠-٩۰-۹0-9]*)/gu,'$1\n').split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
 const lines=value.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
 if(type==='poetry')return lines.length?lines:[value];
 if(lines.length>1)return lines;
 const parts=value.split(/(?<=[.!?؟؛])\s+/u).map(x=>x.trim()).filter(Boolean);
 return parts.length?parts:[value];
}
function analyzeText(text,options){
 const mode=typeof options==='string'?options:(options&&options.mode)||'auto';
 const base=baseAnalyzeText(text);if(!String(text||'').trim())return base;
 let type=mode;
 if(mode==='auto')type=(base.genre.type==='quran'||detectUnmarkedQuran(text))?'quran':base.genre.type;
 if(!['quran','poetry','prose'].includes(type))type=base.genre.type;
 const units=splitUnits(text,type).map((part,index)=>({index:index+1,...engine.analyze(part)}));
 const safeUnits=units.length?units:base.units;
 const confidence=safeUnits.length?Math.min(...safeUnits.map(x=>x.confidence)):0;
 const genre={
  quran:{type:'quran',label:'نص قرآني — وضع الإعراب القرآني',description:'عولج النص في وضع النص القرآني. التعرّف الآلي قرينة مساعدة فقط، وليس إثباتاً لصحة النص أو نسبته؛ طابق الرسم والضبط مع مصحف موثوق.'},
  poetry:{type:'poetry',label:'نص شعري',description:'عولجت الأسطر بوصفها أبياتاً أو أشطاراً شعرية؛ قد يؤثر الوزن والضرورة والسياق في توجيه الإعراب.'},
  prose:{type:'prose',label:'نثر أو جملة عربية',description:'عولج النص بوصفه نثراً أو جملة عربية، مع تحليل الكلمات والعوامل والروابط بحسب القواعد المتاحة.'}
 }[type];
 const warnings=[...new Set(safeUnits.flatMap(x=>x.warnings))];
 if(type==='quran')warnings.unshift(detectUnmarkedQuran(text)?'تعرّف المحرك على عبارة قرآنية معروفة دون علامات الآيات؛ هذا تعرّف تقريبي لا يغطي جميع الآيات ولا يثبت النسبة.':'اختير وضع القرآن يدوياً؛ لا يتحقق المحرك من صحة النص أو الرسم العثماني أو التشكيل. راجع المصحف المعتمد.','قد تتعدد أوجه الإعراب في الآية الواحدة، وقد تتعلق بعض الجمل بما قبلها أو بعدها؛ يلزم عرض السياق ومراجعة كتب إعراب القرآن.');
 if(type==='poetry')warnings.unshift('الإعراب الشعري قد يتأثر بتقديم وتأخير الشاعر والحذف والضرورة الشعرية؛ لا يُستنتج الوزن من الإعراب وحده.');
 if(type==='prose')warnings.push('إذا كان النص بلا تشكيل أو علامات ترقيم فقد تتعدد أوجه القراءة والإعراب؛ أضف السياق أو التشكيل عند الإمكان.');
 return {...base,genre,units:safeUnits,tokens:safeUnits.flatMap(x=>x.tokens),confidence,warnings:[...new Set(warnings)],
 summary:'تم تحليل '+safeUnits.length+' مقطعاً في وضع '+genre.label+'. مؤشر الثقة تعليمي تقريبي وليس احتمالاً إحصائياً لصحة الإعراب.',
 notes:[...base.notes,'يدعم المحرك النص المشكول وغير المشكول، والنثر والشعر والنص القرآني في وضع مستقل. لا يضمن التعرف التلقائي على كل آية قرآنية؛ يمكن اختيار نوع النص يدوياً.']};
}
engine.analyzeText=analyzeText;engine.classifyText=text=>analyzeText(text).genre;engine.version='1.1.0';engine.detectUnmarkedQuran=detectUnmarkedQuran;
})(typeof window!=='undefined'?window:globalThis);
(function(root){
'use strict';
if(typeof document==='undefined'||!root.SharafGrammarEngine||!root.SharafGrammarEngineUI)return;
const original=root.SharafGrammarEngineUI.render;
root.SharafGrammarEngineUI.render=function(){
 const input=document.getElementById('sentence'),mode=document.getElementById('grammarTextMode'),out=document.getElementById('parseOut');
 if(!input||!mode||!out)return original();
 const result=root.SharafGrammarEngine.analyzeText(input.value,{mode:mode.value});
 if(!result.tokens.length){out.textContent=result.summary;return}
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const rows=result.units.map((unit,index)=>'<section class="grammar-analysis-unit"><h3>المقطع '+(index+1)+': '+esc(unit.sentence)+'</h3><div class="grammar-engine-grid">'+unit.tokens.map(t=>'<article class="grammar-token-card"><div class="grammar-token-head"><b>'+esc(t.word)+'</b><span>'+esc(t.m.kind)+'</span><small>'+Math.round(t.confidence*100)+'%</small></div><div><strong>الموقع الإعرابي:</strong> '+esc(t.role)+'</div><div><strong>الحكم:</strong> '+esc(t.case)+'</div><div><strong>العلامة:</strong> '+esc(t.marker)+'</div><div><strong>العامل:</strong> '+esc(t.factor)+'</div><p>'+esc(t.explain)+'</p>'+(t.alternatives.length?'<details><summary>احتمالات أخرى</summary>'+t.alternatives.map(x=>'<p>'+esc(x)+'</p>').join('')+'</details>':'')+'</article>').join('')+'</div></section>').join('');
 out.innerHTML='<div class="grammar-engine-summary"><b>نوع النص: '+esc(result.genre.label)+'</b><p>'+esc(result.genre.description)+'</p><b>النص المدخل</b><p class="grammar-input-sentence" dir="rtl">'+esc(result.sentence)+'</p><b>'+esc(result.kind)+'</b><p>'+esc(result.summary)+'</p><div class="grammar-confidence"><span>مؤشر الثقة التعليمي</span><b>'+result.confidence+'%</b></div></div><div class="grammar-engine-grid">'+rows+'</div>'+(result.warnings.length?'<div class="grammar-engine-warning"><b>تنبيهات مهمة</b>'+result.warnings.map(x=>'<p>'+esc(x)+'</p>').join('')+'</div>':'')+'<details class="grammar-method"><summary>كيف وصل المحرك إلى النتيجة؟</summary>'+result.notes.map(x=>'<p>'+esc(x)+'</p>').join('')+'</details>';
};
document.addEventListener('change',e=>{if(e.target&&e.target.id==='grammarTextMode')root.SharafGrammarEngineUI.render()});
})(typeof window!=='undefined'?window:globalThis);
