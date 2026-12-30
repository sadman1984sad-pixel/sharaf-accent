import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import vm from 'node:vm';
const [curriculumSource,baseCurriculumSource,ui,html,css,sw,workflow,packageText,gradle,app,contentExpansion,storyExpansion093]=await Promise.all([
 readFile('story-world-curriculum.js','utf8'),readFile('curriculum-expanded.js','utf8'),readFile('story-world.js','utf8'),readFile('index.html','utf8'),readFile('story-world.css','utf8'),readFile('sw.js','utf8'),readFile('.github/workflows/android-apk.yml','utf8'),readFile('package.json','utf8'),readFile('app/build.gradle','utf8'),readFile('app.js','utf8'),readFile('content-expansion-092.js','utf8'),readFile('story-world-expansion-093.js','utf8')
]);
const sandbox={window:{}};vm.runInNewContext(curriculumSource,sandbox);vm.runInNewContext(baseCurriculumSource,sandbox);vm.runInNewContext(await readFile('story-world-expansion-080.js','utf8'),sandbox);vm.runInNewContext(contentExpansion,sandbox);vm.runInNewContext(storyExpansion093,sandbox);const d=sandbox.window.SharafStoryWorldCurriculum;
assert.ok(d,'story-world curriculum loads');assert.equal(d.version,'0.8.0');assert.deepEqual(Array.from(d.languages).sort(),['ar','de','en','fr','tr']);
for(const id of ['first-day-school','green-rooftop','lost-and-found','science-fair']){const x=d.stories.find(item=>item.id===id);assert.ok(x&&x.scenes.length>=6,id+' must be a complete six-scene story');assert.equal(x.length,'long',id+' must be classified as long');for(const scene of x.scenes){for(const l of d.languages)assert.ok(String(scene.text?.[l]||'').length>15,id+' expanded scene '+l);assert.ok((scene.items||[]).length>=2,id+' scene requires interactive learning objects');}}
const project=d.stories.find(x=>x.id==='team-project');assert.ok(project&&project.scenes.length>=7,'team project must be expanded to a seven-scene story');for(const scene of project.scenes)assert.ok(scene.text.ar&&scene.text.fr,'each project scene needs Arabic and French translations');assert.ok(d.prepositions.length>=10);assert.ok(d.verbs.length>=8);assert.ok(d.phrasal.length>=8);assert.ok(d.stories.length>=4);assert.ok(d.history.length>=6);assert.ok(d.idioms.length>=8);assert.ok(d.pronunciation.length>=5);
for(const x of d.prepositions){for(const k of ['word','title','meaning','story','example','tip'])for(const l of d.languages)assert.ok(String(x[k]?.[l]||'').length>0,x.id+' '+k+' '+l);assert.ok(x.objects.length>=3)}
for(const x of d.verbs){for(const k of ['word','forms','story','example','tip'])for(const l of d.languages)assert.ok(String(x[k]?.[l]||'').length>(k==='word'?0:2),x.id+' '+k+' '+l)}
for(const x of d.phrasal){for(const k of ['equiv','story','tip'])for(const l of d.languages)assert.ok(String(x[k]?.[l]||'').length>2,x.id+' '+k+' '+l)}
for(const s of d.stories){for(const k of ['title','description'])for(const l of d.languages)assert.ok(String(s[k]?.[l]||'').length>2,s.id+' '+k+' '+l);assert.ok(s.scenes.length>=2);assert.ok(s.scenes.some(scene=>(scene.items||[]).length>=2),s.id+' interactive scenes');for(const scene of s.scenes){for(const l of d.languages)assert.ok(String(scene.text?.[l]||'').length>15,s.id+' scene '+l);for(const item of (scene.items||[]))for(const k of ['word','detail'])for(const l of d.languages)assert.ok(String(item[k]?.[l]||'').length>2,s.id+' object '+l)}}
for(const x of d.history)for(const k of ['title','summary','note','fact'])for(const l of d.languages)assert.ok(String(x[k]?.[l]||'').length>5,x.id+' '+k+' '+l);
for(const x of d.idioms)for(const k of ['phrase','meaning','example'])for(const l of d.languages)assert.ok(String(x[k]?.[l]||'').length>3,x.id+' '+k+' '+l);
for(const l of d.languages)assert.ok((d.podcasts[l]||[]).length>=2,'podcasts '+l);
for(const l of d.languages)assert.ok((d.songTerms[l]||[]).length>=4,'song terms '+l);
for(const x of d.regions)for(const k of ['title','note'])for(const l of d.languages)assert.ok(String(x[k]?.[l]||'').length>4,'region '+k+' '+l);
for(const x of d.questions)for(const k of ['q','why'])for(const l of d.languages)assert.ok(String(x[k]?.[l]||'').length>5,'quiz '+l);
for(const id of ['storyworld','kids-stories','history','podcast','song-lab','idioms','pronunciation','detective','language-world','language-notebook'])assert.ok(html.includes('id="view-'+id+'"'),'page '+id);
for(const id of ['learningLanguage','storyWorldContent','kidsStoryContent','historyContent','podcastContent','songLabContent','idiomsContent','pronunciationContent','detectiveContent','regionsContent','notebookContent'])assert.ok(html.includes('id="'+id+'"'),'container '+id);
assert.ok(html.includes('story-world-curriculum.js')&&html.includes('story-world-expansion-080.js')&&html.includes('story-world-expansion-093.js')&&html.includes('story-world.js')&&html.includes('story-world.css'));
assert.ok(html.includes('data-nav="kids-stories"')&&html.includes('data-nav="song-lab"'));
assert.ok(ui.includes('AndroidTTS')&&ui.includes('speechSynthesis')&&ui.includes('sharaf-learning-language'));
assert.ok(ui.includes('data-story-object')&&ui.includes('data-scene-next')&&ui.includes('data-analyze-song'));
assert.ok(css.length>5000&&css.includes('.sw-story-translations')&&css.includes('.sw-story-player')&&css.includes('@media(max-width:560px)'));
assert.ok(sw.includes('v0.9.4')&&sw.includes('story-world-curriculum.js')&&sw.includes('story-world-expansion-080.js')&&sw.includes('story-world.js')&&sw.includes('story-world.css'));
assert.ok(workflow.includes('node --check story-world.js')&&workflow.includes('node tests/story-world-test.mjs')&&workflow.includes('story-world-curriculum.js')&&workflow.includes('story-world.js')&&workflow.includes('Sharaf-Al-Alsun-0.9.4-debug-APK'));
assert.equal(JSON.parse(packageText).version,'0.9.4');assert.ok(gradle.includes('versionCode 13')&&gradle.includes("versionName '0.9.4'"));assert.ok(app.includes("version:'0.9.4'"));
console.log('Sharaf Al-Alsun 0.8.0 story world tests passed:',JSON.stringify({prepositions:d.prepositions.length,verbs:d.verbs.length,phrasal:d.phrasal.length,stories:d.stories.length,history:d.history.length,idioms:d.idioms.length,podcasts:Object.fromEntries(Object.entries(d.podcasts).map(([k,v])=>[k,v.length]))}));
