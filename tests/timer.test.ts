import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { Timer, preferences } from '../src/timer.ts';

test('three independent defaults and the 1 second to 2 hour bounds', () => {
  const timer = new Timer();
  assert.deepEqual(timer.durations, { focusTime: 1500, shortBreak: 300, longBreak: 900 });
  timer.setSeconds(0);
  assert.equal(timer.remainingMs, 1000);
  timer.setSeconds(86400);
  assert.equal(timer.remainingMs, 7200000);
  timer.switchMode('shortBreak');
  assert.equal(timer.remainingMs, 300000);
  timer.setSeconds(45);
  timer.switchMode('longBreak');
  assert.equal(timer.remainingMs, 900000);
  timer.switchMode('focusTime');
  assert.equal(timer.remainingMs, 7200000);
  timer.switchMode('shortBreak');
  assert.equal(timer.remainingMs, 45000);
});

test('pause excludes elapsed wall time and editing only changes this round', () => {
  const timer = new Timer();
  timer.toggle(100);
  timer.toggle(2300);
  timer.tick(6500);
  assert.equal(timer.focusMs, 2200);
  assert.equal(timer.remainingMs, 1497800);
  timer.adjust(60, 6500);
  timer.toggle(8500);
  timer.setSeconds(10, 9500);
  assert.equal(timer.remainingMs, 10000);
  assert.equal(timer.focusMs, 3200);
  timer.reset(11500);
  assert.equal(timer.remainingMs, 1500000);
  assert.equal(timer.focusMs, 5200);
  assert.equal(timer.count, 0);
});

test('overtime contributes to focus time and each round completes once', () => {
  const timer = new Timer();
  timer.setSeconds(2);
  timer.toggle(0);
  assert.equal(timer.tick(1999), false);
  assert.deepEqual(timer.display(), { minutes: 0, seconds: 1, negative: false });
  assert.equal(timer.tick(2000), true);
  assert.deepEqual(timer.display(), { minutes: 0, seconds: 0, negative: false });
  assert.equal(timer.tick(137000), false);
  assert.deepEqual(timer.display(), { minutes: 2, seconds: 15, negative: true });
  timer.setSeconds(30, 137000);
  assert.equal(timer.tick(168000), false);
  assert.equal(timer.focusMs, 168000);
  assert.equal(timer.count, 1);
});

test('every fourth focus leads to a long break, all breaks return to idle focus', () => {
  const timer = new Timer();
  let now = 0;
  for (let i = 1; i <= 8; i++) {
    timer.toggle(now);
    now += 1500000;
    assert.equal(timer.tick(now), true);
    assert.equal(timer.nextMode, i % 4 === 0 ? 'longBreak' : 'shortBreak');
    timer.switchMode(timer.nextMode, now);
    assert.equal(timer.status, 'idle');
    timer.toggle(now);
    now += 1000000;
    assert.equal(timer.tick(now), true);
    assert.equal(timer.nextMode, 'focusTime');
    timer.switchMode(timer.nextMode, now);
    assert.equal(timer.status, 'idle');
    assert.equal(timer.count, i);
    assert.equal(timer.focusMs, i * 1500000);
  }
});

test('a saved running deadline survives closed tabs, reload and throttling', () => {
  const timer = new Timer();
  timer.toggle(5000);
  const restored = new Timer(JSON.parse(JSON.stringify(timer)));
  assert.equal(restored.tick(1510000), true);
  assert.equal(restored.remainingMs, -5000);
  assert.equal(restored.focusMs, 1505000);
  const again = new Timer(JSON.parse(JSON.stringify(restored)));
  assert.equal(again.tick(1511000), false);
  assert.equal(again.count, 1);
  assert.equal(again.focusMs, 1506000);
  again.tick(1509000);
  assert.equal(again.focusMs, 1506000);
});

test('space at the deadline ends the session, reset clears totals but keeps settings', () => {
  const timer = new Timer();
  timer.setSeconds(10);
  timer.toggle(0);
  timer.toggle(10000);
  assert.equal(timer.status, 'idle');
  assert.equal(timer.focusMs, 10000);
  assert.equal(timer.count, 1);
  timer.reset(10000, true);
  assert.equal(timer.focusMs, 0);
  assert.equal(timer.count, 0);
  assert.equal(timer.durations.focusTime, 10);
});

test('manual zero during pause or countdown completes once', () => {
  for (const paused of [false, true]) {
    const timer = new Timer();
    timer.toggle(0);
    if (paused) timer.toggle(1000);
    assert.equal(timer.setSeconds(0, 2000), true);
    assert.equal(timer.tick(3000), false);
    assert.equal(timer.count, 1);
    assert.equal(timer.focusMs, paused ? 1000 : 3000);
  }
});

test('stored values recover safely and an intentional silent preference survives', () => {
  const timer = new Timer({ status: 'running', count: -1, focusMs: NaN, checkpoint: null });
  assert.equal(timer.status, 'paused');
  assert.equal(timer.count, 0);
  assert.equal(timer.focusMs, 0);
  assert.equal(preferences({ ringDuration: 0 }).ringDuration, 0);
  assert.equal(preferences({ volume: 12 }).volume, 5);
  assert.equal(preferences().ringDuration, 60);
});
