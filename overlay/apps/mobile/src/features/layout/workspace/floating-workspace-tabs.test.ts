import { describe, expect, it } from "vite-plus/test";
import { compactWorkspaceMetrics } from "./floating-workspace-tabs";

describe("phone workspace navigation", () => {
  it("places a fixed compose target to the right of the four full-width tabs", () => {
    const view = compactWorkspaceMetrics(360, 0, 0);
    expect(view.composeWidth).toBe(48);
    expect(view.tabsWidth / 4).toBe(71);
  });

  it("keeps compose and navigation disjoint when the number of visible tabs changes", () => {
    for (const width of [320, 360, 393, 412, 600]) {
      for (const count of [1, 2, 3, 4, 5]) {
        const view = compactWorkspaceMetrics(width, 0, 0);
        expect(view.composeWidth).toBeGreaterThanOrEqual(48);
        expect(view.tabsWidth).toBeGreaterThanOrEqual(48 * count);
        expect(view.left + view.composeWidth + 8 + view.tabsWidth + view.right).toBeLessThanOrEqual(
          width,
        );
        expect(view.height).toBeGreaterThanOrEqual(48);
      }
    }
  });

  it("keeps both buttons and tabs away from a display cutout", () => {
    const view = compactWorkspaceMetrics(412, 32, 24);
    expect(view.left).toBe(32);
    expect(view.right).toBe(24);
    expect(view.height).toBe(64);
    expect(view.composeWidth + view.tabsWidth + 8).toBeLessThanOrEqual(412 - 32 - 24);
  });
});
