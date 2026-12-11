const { test } = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');

function setup() {
  const plays = [], callbacks = { blocked: 0, error: 0 };
  let audio;
  class FakeAudio {
    constructor() { audio = this; }
    play() { plays.push(this.src); return this.rejection ? Promise.reject(this.rejection) : Promise.resolve(); }
    pause() {}
  }
  const window = {};
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../voice-audio.js'), 'utf8'), { window, Audio: FakeAudio, setTimeout, clearTimeout });
  const voice = window.createRecordedVoice({ names: ['Shoulder Tap'], aliases: {}, onBlocked: () => callbacks.blocked++, onError: () => callbacks.error++ });
  return { voice, audio, plays, callbacks };
}
test('recorded announcements preserve name, target, prompt and countdown order', () => {
  const { voice, audio, plays } = setup(); let ended = 0;
  voice.speak('Shoulder Tap. 15 reps.'); voice.speak('Go', () => ended++);
  for (let step = 0; step < 4; step++) audio.onended();
  assert.deepEqual(plays, ['/assets/voice/name-shoulder-tap.mp3', '/assets/voice/number-15.mp3', '/assets/voice/reps.mp3', '/assets/voice/go.mp3']);
  assert.equal(ended, 1); assert.equal(voice.busy, false);
  assert.equal(audio.playbackRate, 1);
});
test('pause and skip invalidate old recording callbacks', () => {
  const { voice, audio, plays } = setup(); let ended = 0;
  voice.speak('Shoulder Tap. 10 reps.', () => ended++);
  const stale = audio.onended;
  voice.cancel(); voice.speak('2'); stale();
  assert.equal(plays.length, 2); assert.equal(ended, 0);
  assert.equal(voice.busy, true); audio.onended(); assert.equal(voice.busy, false);
});
test('all supported counts use existing clips, including values above 100', () => {
  const { voice, audio, plays } = setup();
  for (let number = 1; number <= 1000; number++) {
    voice.speak(String(number));
    while (voice.busy) audio.onended();
  }
  for (const file of new Set(plays)) assert.ok(fs.statSync(path.join(__dirname, '..', file)).size > 200, file);
});
test('autoplay rejection clears the queue and requests a user gesture', async () => {
  const { voice, audio, callbacks } = setup();
  audio.rejection = Object.assign(new Error('Blocked'), { name: 'NotAllowedError' });
  voice.speak('1'); voice.speak('2');
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(callbacks.blocked, 1); assert.equal(voice.busy, false);
});
test('unavailable audio cannot deadlock the announcement queue', () => {
  const { voice, audio, callbacks } = setup(); let ended = 0;
  voice.speak('Shoulder Tap. 10 reps.', () => ended++);
  while (voice.busy) audio.onerror();
  assert.equal(ended, 1); assert.equal(callbacks.error, 3);
});

test('announcement playback rate does not change the following rep counting rate', () => {
  const { voice, audio } = setup();
  voice.speak('Shoulder Tap. 10 reps.', null, 1.4);
  voice.speak('1');
  for (let part = 0; part < 3; part++) { assert.equal(audio.playbackRate, 1.4); audio.onended(); }
  assert.equal(audio.playbackRate, 1);
  audio.onended();
});
