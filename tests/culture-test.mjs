import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import vm from 'node:vm';
const [curriculumSource,ui,html,css,sw,workflow,java,pkgText,gradle]=await Promise.all([
 readFile('culture-curriculum.js','utf8'),readFile('culture.js','utf8'),readFile('index.html','utf8'),readFile('culture.css','utf8'),readFile('sw.js','utf8'),readFile('.github/workflows/android-apk.yml','utf8'),readFile('app/src/main/java/com/sharafaccent/app/MainActivity.java','utf8'),readFile('package.json','utf8'),readFile('app/build.gradle','utf8')
]);
const sandbox={window:{}};vm.runInNewContext(curriculumSource,sandbox);
const c=sandbox.window.SharafCultureCurriculum;
assert.ok(c,'culture curriculum loads');
assert.equal(c.version,'0.9.6');
const dialects=c.tracks.dialects.lessons,music=c.musicLessons,cinema=c.cinemaLessons;
assert.ok(dialects.length>=55,'expanded American dialect catalogue');
for(const category of ['everyday','regional','aae'])assert.ok(dialects.filter(x=>x.track===category).length>5,'dialect category '+category);
for(const x of dialects){assert.ok(String(x.form||'').trim().length>=2,x.id+' form');assert.ok(String(x.standard||'').trim().length>=2,x.id+' standard');for(const k of ['ar','context','example','exampleAr','grammar','usage','pronunciation','caution'])assert.ok(String(x[k]||'').trim().length>4,x.id+' '+k);assert.ok(x.alternatives.length>=2,x.id+' alternatives');}
assert.ok(music.length>=30,'expanded classic, modern and global song catalogue');
const globalLanguages=['ar-SA','fr-FR','tr-TR','de-DE','es-ES','hi-IN','ja-JP','ko-KR','te-IN'];
for(const code of globalLanguages){const item=music.find(x=>x.languageCode===code);assert.ok(item,'global music language '+code);assert.ok(item.languageName&&item.origin,'language and origin metadata '+code);assert.ok(item.recordingSearchUrl.includes('music.youtube.com/search'),'original recording search link '+code);assert.ok(item.appleMusicSearchUrl.includes('music.apple.com'),'Apple Music search link '+code);}
assert.ok(music.filter(x=>x.languageCode!=='en-US').length>=10,'multilingual music catalogue');
assert.ok(music.filter(x=>x.year<2000).length>=7,'classic songs represented');
assert.ok(music.filter(x=>x.year>=2016).length>=8,'modern songs represented');
for(const x of music){for(const k of ['title','artist','year','era','genre','context','example','literal','natural','grammar','culture','sourceNote'])assert.ok(String(x[k]||'').trim().length>3,x.id+' '+k);assert.ok(x.terms.length>=3,x.id+' word analysis');assert.match(x.sourceNote,/أصلية|من إنشاء|original/i,x.id+' original teaching sentence');assert.ok(x.alternatives.length>=2,x.id+' alternatives');}
assert.ok(cinema.length>=35,'classic and modern film/TV catalogue');
assert.ok(cinema.filter(x=>x.year<2000).length>=8,'classic films represented');
assert.ok(cinema.filter(x=>x.year>=2016).length>=10,'modern films represented');
assert.ok(cinema.filter(x=>x.title.startsWith('The Office')||x.title.startsWith('Friends')||x.title.startsWith('Modern Family')||x.title.startsWith('Stranger Things')||x.title.startsWith('Ted Lasso')).length>=5,'television dialogue pathways');
for(const x of cinema){assert.ok(String(x.title||'').trim().length>=2,x.id+' title');for(const k of ['director','year','era','genre','context','example','literal','natural','grammar','culture','sourceNote'])assert.ok(String(x[k]||'').trim().length>3,x.id+' '+k);assert.ok(x.terms.length>=3,x.id+' word analysis');assert.match(x.sourceNote,/أصلية|من إنشاء|original/i,x.id+' original screenplay-safe example');assert.ok(x.subtitle.length>10,x.id+' subtitle strategy');}
assert.equal(new Set(dialects.map(x=>x.id)).size,dialects.length,'unique dialect lesson IDs');
assert.equal(new Set(music.map(x=>x.id)).size,music.length,'unique music lesson IDs');
assert.equal(new Set(cinema.map(x=>x.id)).size,cinema.length,'unique cinema lesson IDs');
assert.ok(c.copyrightPolicy.includes('لا يتضمن'),'copyright policy');
for(const id of ['view-dialects','view-music','view-cinema'])assert.ok(html.includes(id),'dedicated view '+id);
for(const name of ['culture-curriculum.js','culture.js','culture.css'])assert.ok(html.includes(name),'HTML includes '+name);
assert.ok(ui.includes('data-culture-speak')&&ui.includes('0.72')&&ui.includes('1.18'),'adjustable speech UI');
assert.ok(ui.includes("item.languageCode||'en-US'"),'speech follows the song language');
assert.ok(ui.includes('YouTube Music')&&ui.includes('Apple Music'),'official recording discovery links');
assert.ok(ui.includes('data-culture-back')&&ui.includes('الدرس السابق')&&ui.includes('الدرس التالي'),'lesson navigation UI');
assert.ok(ui.includes('history.pushState')&&ui.includes("addEventListener('popstate'"),'browser and Android history');
assert.ok(ui.includes('sharaf-culture-favorites'),'offline favorites');
assert.ok(css.length>7000&&css.includes('.culture-grid')&&css.includes('@media(max-width:560px)')&&css.includes('.light .culture-card'),'responsive culture styling');
assert.ok(sw.includes('v1.0.4-grammar')&&sw.includes('culture-curriculum.js')&&sw.includes('culture.js')&&sw.includes('culture.css'),'offline service worker cache');
assert.ok(workflow.includes('node tests/culture-test.mjs'),'CI runs culture curriculum tests');
assert.ok(workflow.includes('cp index.html')&&['culture-curriculum.js','culture.js','culture.css'].every(name=>workflow.includes(name)),'Android packages all culture assets');
assert.ok(java.includes('speakWithRate')&&java.includes('setSpeechRate'),'Android variable speech rate bridge');
assert.equal(JSON.parse(pkgText).version,'1.0.3');
assert.ok(gradle.includes('versionCode 22')&&gradle.includes("versionName '1.0.3'"),'Android version metadata');
console.log('Sharaf Al-Alsun 0.8.0 culture tests passed:',JSON.stringify({dialects:dialects.length,everyday:dialects.filter(x=>x.track==='everyday').length,regional:dialects.filter(x=>x.track==='regional').length,aae:dialects.filter(x=>x.track==='aae').length,music:music.length,musicClassic:music.filter(x=>x.year<2000).length,musicModern:music.filter(x=>x.year>=2016).length,cinema:cinema.length,cinemaClassic:cinema.filter(x=>x.year<2000).length,cinemaModern:cinema.filter(x=>x.year>=2016).length}));
