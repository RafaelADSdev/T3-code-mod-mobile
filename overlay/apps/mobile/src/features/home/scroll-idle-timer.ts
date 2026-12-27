/**
 * A trailing debounce for scroll events. Move the deadline as events arrive,
 * keeping the existing wake-up unless the new deadline is earlier. This avoids
 * cancelling and allocating a native timer for every frame of a fling.
 */
export function createScrollIdleTimer() {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let deadline = 0;
  let callback: (() => void) | undefined;

  const wake = () => {
    const remaining = deadline - performance.now();
    if (remaining > 0) {
      timer = setTimeout(wake, Math.ceil(remaining));
      return;
    }
    timer = undefined;
    const run = callback;
    callback = undefined;
    run?.();
  };

  const cancel = () => {
    if (timer !== undefined) clearTimeout(timer);
    timer = undefined;
    callback = undefined;
  };

  const schedule = (run: () => void, delayMs: number) => {
    const next = performance.now() + delayMs;
    if (timer !== undefined && next < deadline) cancel();
    deadline = next;
    callback = run;
    if (timer === undefined) timer = setTimeout(wake, delayMs);
  };
  return { schedule, cancel };
}
