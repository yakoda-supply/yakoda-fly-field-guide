import test from 'node:test';
import assert from 'node:assert/strict';
import { createInactivityTimer } from '../../src/lib/inactivity.js';

test('activity extends the deadline; expiry happens once; cleanup stops callbacks', () => {
  let now = 0, callback, expired = 0;
  const clock = {now: () => now, set: fn => {callback = fn; return 1;}, clear: () => {callback = null;}};
  const timer = createInactivityTimer(() => expired++, 90000, clock);
  now = 80000; timer.reset();
  now = 90000; timer.check(); assert.equal(expired, 0);
  now = 170000; callback(); assert.equal(expired, 1);
  timer.check(); timer.reset(); assert.equal(expired, 1);
  const another = createInactivityTimer(() => expired++, 90000, clock);
  another.stop(); now += 100000; another.check(); assert.equal(expired, 1);
});

test('resuming after a suspended deadline expires immediately', () => {
  let now = 0, expired = false;
  const timer = createInactivityTimer(() => {expired = true;}, 90000, {now: () => now, set: () => 1, clear: () => {}});
  now = 200000; timer.check(); assert.equal(expired, true);
});
