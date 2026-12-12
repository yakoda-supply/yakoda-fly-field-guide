import test from 'node:test';
import assert from 'node:assert/strict';
import { colorSwipeStep, createColorWheelGesture } from '../../src/lib/color-swipe.js';
test('horizontal swipes navigate in either direction', () => {
  assert.equal(colorSwipeStep(-80, 10), 1);
  assert.equal(colorSwipeStep(80, -10), -1);
});
test('taps, short drags, vertical scrolling and diagonal gestures do not change color', () => {
  for (const [dx, dy] of [[0,0],[39,0],[10,100],[45,50],[-45,-50]]) assert.equal(colorSwipeStep(dx,dy),0);
});

test('trackpad momentum advances once until the gesture rests', () => {
  const step = createColorWheelGesture();
  assert.equal(step(25, 0), 0);
  assert.equal(step(40, 16), 1);
  assert.equal(step(100, 32), 0);
  assert.equal(step(30, 100), 0);
  assert.equal(step(-80, 400), -1);
  assert.equal(step(-80, 420), 0);
});
