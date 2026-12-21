import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { synthesize, tones } from '../src/sound.ts';
import { preferences } from '../src/timer.ts';

test('each alarm has its own audible non-clipping waveform with silent endpoints', () => {
  const signatures = new Set<string>();
  for (const tone of tones) {
    const samples = synthesize(tone, 48000);
    const peak = samples.reduce((max, x) => Math.max(max, Math.abs(x)), 0);
    assert.ok(peak > .1 && peak < 1, tone);
    assert.equal(samples[0], 0);
    assert.equal(samples.at(-1), 0);
    signatures.add(samples.slice(100, 110).join());
  }
  assert.equal(signatures.size, 6);
});

test('saved alarm choices and a hidden record panel survive reload', () => {
  for (const tone of tones) {
    const p = preferences({ tone, volume: 0, ringDuration: 12, showRecords: false });
    assert.equal(p.tone, tone);
    assert.equal(p.volume, 0);
    assert.equal(p.ringDuration, 12);
    assert.equal(p.showRecords, false);
  }
  assert.equal(preferences().tone, 'wood');
});
