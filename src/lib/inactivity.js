// A deadline, rather than a repeating interval, also handles suspended kiosk tabs.
export function createInactivityTimer(onIdle, duration, clock = {
  now: () => Date.now(), set: (fn, ms) => setTimeout(fn, ms), clear: id => clearTimeout(id),
}) {
  let deadline;
  let timer;
  let stopped = false;
  function check() {
    if (stopped) return;
    clock.clear(timer);
    const remaining = deadline - clock.now();
    if (remaining <= 0) { stopped = true; onIdle(); }
    else timer = clock.set(check, remaining);
  }
  function reset() {
    if (stopped) return;
    deadline = clock.now() + duration;
    check();
  }
  reset();
  return { reset, check, stop() { stopped = true; clock.clear(timer); } };
}
