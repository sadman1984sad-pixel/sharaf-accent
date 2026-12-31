import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const curriculum = await readFile(new URL('../story-world-curriculum.js', import.meta.url), 'utf8');
const base = await readFile(new URL('../story-world-expansion-080.js', import.meta.url), 'utf8');
const expansion = await readFile(new URL('../content-expansion-092.js', import.meta.url), 'utf8');
const stories = await readFile(new URL('../story-world-expansion-093.js', import.meta.url), 'utf8');
const moreStories = await readFile(new URL('../story-world-expansion-103.js', import.meta.url), 'utf8');
const ui = await readFile(new URL('../story-world.js', import.meta.url), 'utf8');
const css = await readFile(new URL('../story-world.css', import.meta.url), 'utf8');
const sw = await readFile(new URL('../sw.js', import.meta.url), 'utf8');
const sandbox = { window: {}, console };
vm.runInNewContext(curriculum, sandbox);
vm.runInNewContext(base, sandbox);
vm.runInNewContext(expansion, sandbox);
vm.runInNewContext(stories, sandbox);
vm.runInNewContext(moreStories, sandbox);
const data = sandbox.window.SharafStoryWorldCurriculum;
for (const id of ['space-garden','grandmas-garden','robot-kindness']) {
  const story = data.stories.find(x => x.id === id);
  assert.ok(story, 'missing story: '+id);
  assert.ok(story.illustration, 'story must have an illustration: '+id);
  assert.ok(story.illustration.endsWith('.svg'), 'story artwork should use lightweight vector illustration: '+id);
  assert.ok(story.scenes.length >= 3, 'story must have multiple scenes: '+id);
  for (const scene of story.scenes) for (const language of ['ar','en','fr','tr','de']) {
    assert.ok(scene.text[language]?.length > 60, id+' scene translation '+language);
  }
}
assert.ok(data.stories.length >= 16, 'children story library should include the six new adventures');
for (const id of ['ocean-rescue','mystery-library','powerless-day','new-school-friend','neighbourhood-inventors','forest-guardians']) {
  const story = data.stories.find(x => x.id === id);
  assert.ok(story, 'missing expanded story: '+id);
  assert.equal(story.length, 'long', id+' must be a long story');
  assert.ok(story.scenes.length >= 4, id+' must have at least four chapters');
  assert.ok(story.illustration?.startsWith('assets/'), id+' must have custom artwork');
  for (const scene of story.scenes) for (const language of ['ar','en','fr','tr','de']) {
    assert.ok(scene.text[language]?.length > 100, id+' needs substantive '+language+' chapter text');
    assert.ok(scene.items?.length >= 2, id+' needs interactive vocabulary');
  }
}
assert.ok(ui.includes('sw-story-chapters') && ui.includes('data-story-listen'), 'all story scenes must render in one scrollable story page');
assert.ok(ui.includes('data-story-rate') && ui.includes('storySlow ? .7 : .92'), 'reader must offer natural and child-slow narration');
assert.ok(ui.includes('AndroidTTS.speakWithRate'), 'native TTS should support selected narration speed');
assert.ok(ui.includes('data-story-complete'), 'reader should save completed stories');
assert.ok(css.includes('.sw-storybook') && css.includes('.sw-story-chapters') && css.includes('.sw-story-audio-bar'), 'storybook layout styles missing');
assert.ok(sw.includes('sharaf-al-alsun-v1.0.3'), 'offline cache must refresh for storybook release');
for (const asset of ['story-space-garden.svg','story-grandma-garden.svg','story-kind-robot.svg','story-ocean-rescue.svg','story-mystery-library.svg','story-powerless-day.svg','story-new-friend.svg','story-neighbourhood-inventors.svg','story-forest-guardians.svg']) {
  assert.ok(sw.includes(asset), 'offline cache missing '+asset);
}

assert.ok(ui.includes('story-world-expansion-103.js') || (await readFile(new URL('../index.html', import.meta.url), 'utf8')).includes('story-world-expansion-103.js'), 'new story data must be loaded by the app');
console.log('Kids storybook 1.0.3 tests passed:', data.stories.length, 'stories');
