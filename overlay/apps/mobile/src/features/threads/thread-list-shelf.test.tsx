import type { LegendListRef } from "@legendapp/list/react-native";
import { EnvironmentId, ThreadId } from "@t3tools/contracts/baseSchemas";
import { ProviderInstanceId } from "@t3tools/contracts/providerInstance";
import {
  buildThreadListItems,
  buildThreadListRowItems,
} from "@t3tools/client-runtime/state/thread-list";
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vite-plus/test";
import { makeThreadShellFixture } from "../../test-fixtures";
import {
  THREAD_LIST_SHELF_SPACER_KEY,
  computeThreadListShelfSpacerHeight,
  insertThreadListShelfSpacer,
  useThreadListShelfAnchor,
} from "./thread-list-shelf-anchor";
import { isWorkingShelfExpanded } from "./threadList";

beforeEach(() => vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true));
afterEach(() => {
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

it("moves the same card down while running and back for attention without touching settled rows", () => {
  const now = "2026-06-02T00:00:00.000Z";
  const environmentId = EnvironmentId.make("local");
  const make = (id: string) =>
    makeThreadShellFixture({
      environmentId,
      id: ThreadId.make(id),
      title: id,
      createdAt: now,
      settledOverride: "active",
    });
  const idle = make("task");
  const running = {
    ...idle,
    runtime: {
      status: "running" as const,
      providerInstanceId: ProviderInstanceId.make("codex"),
      providerName: "Codex",
      activeRunId: null,
      updatedAt: now,
      lastError: null,
    },
  };
  const rows = (task: typeof idle, expanded = true) => {
    const layout = buildThreadListItems({
      threads: [
        task,
        make("recent"),
        { ...make("old"), settledOverride: "settled", settledAt: now },
      ],
      environmentId: null,
      searchQuery: "",
      now,
      workingShelfEnabled: true,
      workingShelfExpanded: expanded,
      settledShelfExpanded: false,
    });
    return insertThreadListShelfSpacer(
      buildThreadListRowItems({
        ...layout,
        pendingTasks: [],
        workingShelfExpanded: expanded,
        settledShelfExpanded: false,
      }),
    );
  };
  const key = "list-thread:local:task";
  const before = rows(idle);
  const during = rows(running);
  expect(before.map((row) => row.key).slice(0, 2)).toContain(key);
  expect(during.map((row) => row.key)).toEqual([
    "list-thread:local:recent",
    THREAD_LIST_SHELF_SPACER_KEY,
    "list-working-shelf",
    key,
    "list-settled-shelf",
  ]);
  expect(during[2]).toMatchObject({ count: 1, expanded: true });
  expect(during[3]).toMatchObject({ item: { variant: "card" } });
  expect(during[4]).toMatchObject({ count: 1, expanded: false });
  expect(rows(running, false).map((row) => row.key)).not.toContain(key);
  for (const task of [{ ...running, hasPendingApprovals: true }, idle]) {
    const after = rows(task).map((row) => row.key);
    expect(after.slice(0, 2)).toContain(key);
    expect(after).not.toContain("list-working-shelf");
    expect(after.slice(-2)).toEqual([THREAD_LIST_SHELF_SPACER_KEY, "list-settled-shelf"]);
  }
});

it("places a single spacer at the first shelf, never after an ordinary result", () => {
  const plain = [{ type: "list-thread" }];
  expect(insertThreadListShelfSpacer(plain)).toBe(plain);
  const shelves = [{ type: "list-snoozed-shelf" }, { type: "list-settled-shelf" }];
  expect(insertThreadListShelfSpacer(shelves).map((row) => row.type)).toEqual([
    THREAD_LIST_SHELF_SPACER_KEY,
    "list-snoozed-shelf",
    "list-settled-shelf",
  ]);
});

it("fills only leftover height and releases it as more cards arrive", () => {
  const height = (contentLength: number, spacerInContent: number, scrollLength = 740) =>
    computeThreadListShelfSpacerHeight({
      scrollLength,
      contentLength,
      spacerInContent,
      nativeTopInset: 20,
    });
  expect(height(420, 0)).toBe(300);
  expect(height(720, 300)).toBe(300);
  expect(height(768, 300)).toBe(252);
  expect(height(1120, 252)).toBe(0);
  expect(height(500, 0, 0)).toBe(0);
});

it("keeps one set of size listeners and coalesces layout signals without resizing on scroll", async () => {
  const listeners = new Map<string, () => void>();
  const sizes = new Map([[THREAD_LIST_SHELF_SPACER_KEY, 0]]);
  const listen = vi.fn((name: string, listener: () => void) => {
    listeners.set(name, listener);
    return () => listeners.delete(name);
  });
  const state = {
    listen,
    sizes,
    scrollLength: 740,
    contentLength: 420,
    indexByKey: () => 2,
    positionAtIndex: () => 160,
  };
  const setItemSize = vi.fn((key: string, size: { height: number }) => {
    state.contentLength += size.height - (sizes.get(key) ?? 0);
    sizes.set(key, size.height);
    listeners.get("totalSize")?.();
  });
  const listRef = { current: { getState: () => state, setItemSize } as unknown as LegendListRef };
  function Probe({ visible }: { visible: boolean }) {
    useThreadListShelfAnchor({
      listRef,
      hasShelves: visible,
      listMounted: true,
      estimatedItemSize: 80,
      nativeTopInset: 0,
      paddingBottom: 84,
    });
    return null;
  }
  const root = createRoot(document.createElement("div"));
  using _root = { [Symbol.dispose]: () => act(() => root.unmount()) };
  await act(async () => root.render(<Probe visible />));
  expect(sizes.get(THREAD_LIST_SHELF_SPACER_KEY)).toBe(320);
  await act(async () => root.render(<Probe visible />));
  expect(listen).toHaveBeenCalledTimes(3);
  state.contentLength += 68;
  for (const emit of listeners.values()) emit();
  await Promise.resolve();
  expect(sizes.get(THREAD_LIST_SHELF_SPACER_KEY)).toBe(252);
  expect(setItemSize).toHaveBeenCalledTimes(2);
  await act(async () => root.render(<Probe visible={false} />));
  expect(listeners.size).toBe(0);
});

it("defaults to expanded only on Android and honors a saved choice on either platform", () => {
  expect(isWorkingShelfExpanded(undefined, "android")).toBe(true);
  expect(isWorkingShelfExpanded(undefined, "ios")).toBe(false);
  expect(isWorkingShelfExpanded(false, "android")).toBe(false);
  expect(isWorkingShelfExpanded(true, "ios")).toBe(true);
});
