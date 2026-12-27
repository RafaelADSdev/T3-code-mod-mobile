import { afterEach, expect, it, vi } from "vite-plus/test";
import { updateFabScroll } from "./fab-scroll";
import { createScrollIdleTimer } from "./scroll-idle-timer";

afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

it("keeps one timer per scroll job and only wakes after the last frame", () => {
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "performance"] });
  const scheduled = vi.spyOn(globalThis, "setTimeout");
  const rows = createScrollIdleTimer();
  const momentum = createScrollIdleTimer();
  const activate = vi.fn();
  const settle = vi.fn();
  // Five seconds at 120 events/s. A per-frame debounce schedules 1200 timers.
  for (let frame = 0; frame < 600; frame++) {
    vi.advanceTimersByTime(frame % 3 === 2 ? 9 : 8);
    rows.schedule(activate, 200);
    momentum.schedule(settle, 400);
  }
  expect(vi.getTimerCount()).toBe(2);
  expect(scheduled.mock.calls.length).toBeLessThanOrEqual(41);
  vi.advanceTimersByTime(199);
  expect(activate).not.toHaveBeenCalled();
  vi.advanceTimersByTime(1);
  expect(activate).toHaveBeenCalledTimes(1);
  expect(settle).not.toHaveBeenCalled();
  vi.advanceTimersByTime(200);
  expect(settle).toHaveBeenCalledTimes(1);
  expect(vi.getTimerCount()).toBe(0);
});

it("honors shorter delays, replaces stale callbacks, and cancels on unmount", () => {
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "performance"] });
  const timer = createScrollIdleTimer();
  const stale = vi.fn();
  const latest = vi.fn();
  timer.schedule(stale, 400);
  vi.advanceTimersByTime(10);
  timer.schedule(latest, 160);
  vi.advanceTimersByTime(160);
  expect(latest).toHaveBeenCalledTimes(1);
  timer.schedule(stale, 200);
  timer.cancel();
  vi.runAllTimers();
  expect(stale).not.toHaveBeenCalled();
  expect(vi.getTimerCount()).toBe(0);
});

it("keeps the compose button stable through overscroll and small direction changes", () => {
  const top = { expanded: true, anchor: 0 };
  expect(updateFabScroll(top, -12, 100)).toBe(top);
  expect(updateFabScroll(top, 30, -1)).toBe(top);
  expect(updateFabScroll(top, 11, 100)).toBe(top);
  const down = updateFabScroll(top, 12, 100);
  expect(down).toEqual({ expanded: false, anchor: 12 });
  const bottom = updateFabScroll(down, 150, 100);
  expect(bottom).toEqual({ expanded: false, anchor: 100 });
  expect(updateFabScroll(bottom, 91, 100)).toBe(bottom);
  expect(updateFabScroll(bottom, 88, 100)).toEqual({ expanded: true, anchor: 88 });
  expect(updateFabScroll(down, 8, 100)).toEqual({ expanded: true, anchor: 8 });
});
