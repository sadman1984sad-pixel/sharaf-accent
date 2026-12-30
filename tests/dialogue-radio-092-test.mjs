import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import vm from 'node:vm';
const content = await readFile(new URL('../content-expansion-092.js', import.meta.url), 'utf8');
const storyBase = await readFile(new URL('../story-world-curriculum.js', import.meta.url), 'utf8');
const storyExpansion080 = await readFile(new URL('../story-world-expansion-080.js', import.meta.url), 'utf8');
const storyExpansion = await readFile(new URL('../story-world-expansion-093.js', import.meta.url), 'utf8');
const radio = await readFile(new URL('../podcast-radio.js', import.meta.url), 'utf8');
const curriculum = { dialogueExtensions: {} };
const storyWorld = { stories: [] };
const window = { SharafExpandedCurriculum: curriculum, SharafStoryWorldCurriculum: storyWorld };
vm.runInNewContext(storyBase, { window, Math, String, Object, Array });
vm.runInNewContext(storyExpansion080, { window, Math, String, Object, Array });
const loadedStoryWorld = window.SharafStoryWorldCurriculum;
vm.runInNewContext(content, { window, Math, String, Object, Array });
vm.runInNewContext(storyExpansion, { window, Math, String, Object, Array });
const expected = ['rental','delivery','school','conference','community','library'];
for (const key of expected) {
  const dialogue = curriculum.dialogueExtensions[key];
  assert.ok(dialogue, 'missing dialogue: ' + key);
  assert.ok(dialogue.lines.length >= 12, 'dialogue is too short: ' + key);
  assert.ok(dialogue.lines.every(row => row.length === 6), 'dialogue must have five language columns: ' + key);
  assert.ok(dialogue.stages.length >= 3, 'dialogue stages missing: ' + key);
  assert.ok(dialogue.vocab.length >= 3, 'dialogue vocabulary missing: ' + key);
}
for (const id of ['first-day-school','green-rooftop','lost-and-found','science-fair']) {
  const story = loadedStoryWorld.stories.find(item => item.id === id);
  assert.ok(story, 'missing story: ' + id);
  assert.ok(story.scenes.length >= 3, 'story needs multiple scenes: ' + id);
  assert.ok(story.scenes.every(scene => scene.items?.length), 'story scene items missing: ' + id);
}
const project = loadedStoryWorld.stories.find(item => item.id === 'team-project');
assert.ok(project && project.scenes.length >= 6, 'long story should contain six scenes');
assert.ok(project.scenes.every(scene => scene.text.ar && scene.text.fr), 'each long-story scene must include Arabic and French');
assert.ok(!radio.includes('window.location') && !radio.includes('<a href='), 'podcast channels must not navigate outside the app');
assert.ok(radio.includes('language-en') && radio.includes('language-fr') && radio.includes('language-tr') && radio.includes('language-de') && radio.includes('language-ar'));
assert.ok(radio.includes('{ar:1,en:2,fr:3,tr:4,de:5}'), 'podcast must use the correct five-language dialogue column order');
assert.ok(radio.includes('setLanguage(next)'), 'podcast must sync with global language changes');
assert.ok(radio.includes('window.AndroidTTS.stop()'), 'radio stop must stop native Android narration');
assert.ok(radio.includes('speakWithRate'), 'Android narration must respect playback speed');
assert.ok(radio.includes('radioDockClose') && radio.includes('dockDismissed'), 'mini-player must have a hide control');
assert.ok(radio.includes("pointerdown") && radio.includes("pointermove"), 'mini-player must be draggable');
assert.ok(radio.includes('radio-transcript-toggle') && radio.includes('radioTranscriptBody'), 'podcast transcript must be hideable');
assert.ok(radio.includes('data-radio-line') && radio.includes('highlightSegment'), 'podcast must highlight the active transcript segment');
assert.ok(radio.includes('speakRadioSegment') && radio.includes('SharafRadioNativeDone'), 'Android TTS must advance synchronized transcript segments on completion');
assert.ok(radio.includes('value="0.8"') && radio.includes('value="1"'), 'podcast provides slow and natural playback speeds');
console.log('0.9.2 extended dialogues, story world, and radio station checks passed');
