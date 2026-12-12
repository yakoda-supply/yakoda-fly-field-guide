// Ignore taps, short drags and vertical/diagonal scrolling gestures.
export function colorSwipeStep(dx, dy) {
  return Math.abs(dx) >= 40 && Math.abs(dx) > Math.abs(dy) * 1.4
    ? (dx < 0 ? 1 : -1)
    : 0;
}

// A trackpad emits many wheel events, including momentum after fingers lift.
export function createColorWheelGesture() {
  let last = -Infinity, distance = 0, changed = false;
  return (dx, now) => {
    if (now - last > 220) { distance = 0; changed = false; }
    last = now;
    if (changed) return 0;
    distance += dx;
    if (Math.abs(distance) < 60) return 0;
    changed = true;
    return distance > 0 ? 1 : -1;
  };
}
