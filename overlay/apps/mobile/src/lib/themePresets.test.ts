import { describe, expect, it } from "vite-plus/test";
import { androidWorkspaceNavigationColors } from "../features/layout/workspace/android-workspace-navigation-colors";
import { getMobileTerminalTheme } from "../features/terminal/terminalTheme";
import { HIGHLIGHTS_TOKEN_TYPES } from "./highlights.generated";
import {
  getMobileUniwindThemeName,
  createMobileThemePairPatch,
  createMobileThemeSelectionPatch,
  DEFAULT_MOBILE_THEME_ID,
  flattenThemeColor,
  MOBILE_THEME_IDS,
  MOBILE_THEME_OPTIONS,
  resolveMobileThemeIds,
  themeColorContrastRatio,
} from "./mobileTheme";

import { getMobileThemeRuntimeVariables } from "./mobileThemeVariables";
import { availableThemes, filterThemes } from "./themeCatalog";
import { themeCodePalette } from "./themeCodeColors";
import { isThemePreset } from "./themePresets";

const fixed = MOBILE_THEME_IDS.filter((id) => id !== "material-you");

describe("mobile theme gallery", () => {
  const catalog = availableThemes("oc-nord", false, (item) => item.label);

  it("keeps a stable, unique and searchable catalogue with optional system colors", () => {
    expect(new Set(fixed).size).toBe(30);
    expect(catalog).toHaveLength(fixed.length);
    expect(new Set(catalog.map((item) => item.id))).toEqual(new Set(fixed));
    expect(catalog[0]?.id).toBe("oc-nord");
    expect(availableThemes("material-you", true, (item) => item.label)[0]?.id).toBe("material-you");
    expect(filterThemes(catalog, "rafa", "")).toHaveLength(4);
    expect(filterThemes(catalog, "opencode", "")).toHaveLength(20);
    expect(filterThemes(catalog, "t3", "")).toHaveLength(6);
    for (const [query, label] of [
      ["  ACAI ", "Açaí"],
      ["Ipe", "Ipê"],
      ["CAFE", "Café"],
      ["rosepine", "Rosé Pine"],
      ["Tokyo-Night", "Tokyo Night"],
    ] as const) {
      expect(filterThemes(catalog, "all", query).map((item) => item.label)).toEqual([label]);
    }
    expect(filterThemes(catalog, "opencode", "acai")).toEqual([]);
    expect(filterThemes(catalog, "all", "opencode")).toHaveLength(20);
    expect(isThemePreset("__proto__")).toBe(false);
    expect(resolveMobileThemeIds({ themeId: "unknown" }).light).toBe(DEFAULT_MOBILE_THEME_ID);
    expect(new Set(MOBILE_THEME_OPTIONS.map((item) => item.id)).size).toBe(MOBILE_THEME_IDS.length);
  });

  it("retains previous choices, independent edits and paired themes across serialization", () => {
    const before = resolveMobileThemeIds({ themeId: "grove" });
    const patch = createMobileThemeSelectionPatch(before, "light", "dark", "oc-amoled");
    expect(patch.themeId).toBe("grove");
    const restored = resolveMobileThemeIds(JSON.parse(JSON.stringify(patch)));
    expect(restored).toEqual({ light: "grove", dark: "oc-amoled" });
    expect(before).toEqual({ light: "grove", dark: "grove" });
    expect(createMobileThemeSelectionPatch(restored, "dark", "dark", "rafa-acai").themeId).toBe(
      "rafa-acai",
    );
    for (const id of fixed) {
      expect(resolveMobileThemeIds(createMobileThemePairPatch(id))).toEqual({
        light: id,
        dark: id,
      });
    }
    expect(getMobileThemeRuntimeVariables("oc-amoled", "dark", "android")["--color-screen"]).toBe(
      "#000000",
    );
    expect(getMobileUniwindThemeName("oc-amoled", "dark")).toBe("dark");
    expect(getMobileUniwindThemeName("rafa-cafe", "light")).toBe("light");
  });

  it.each(fixed)("provides readable Android controls, code, reviews and terminal for %s", (id) => {
    for (const scheme of ["light", "dark"] as const) {
      const v = getMobileThemeRuntimeVariables(id, scheme, "android");
      expect(getMobileThemeRuntimeVariables(id, scheme, "android")).toBe(v);
      expect(Object.keys(v).sort()).toEqual(
        Object.keys(getMobileThemeRuntimeVariables("t3-code", scheme, "android")).sort(),
      );
      const check = (fg: string, bg: string, min = 4.5) => {
        const surface = flattenThemeColor(bg, v["--color-screen"]);
        const ink = flattenThemeColor(fg, surface);
        expect(
          themeColorContrastRatio(ink, surface),
          `${scheme} ${id}: ${ink} on ${surface}`,
        ).toBeGreaterThanOrEqual(min);
      };
      for (const name of [
        "--color-foreground",
        "--color-foreground-muted",
        "--color-foreground-secondary",
        "--color-primary-text",
        "--color-placeholder",
      ] as const) {
        for (const surface of [
          "--color-screen",
          "--color-header",
          "--color-card",
          "--color-grouped-card",
          "--color-sheet-solid",
          "--color-input",
          "--color-secondary",
          "--color-composer-surface",
        ] as const)
          check(v[name], v[surface]);
      }
      for (const [fg, bg] of [
        ["--color-primary-foreground", "--color-primary"],
        ["--color-secondary-foreground", "--color-secondary"],
        ["--color-danger-foreground", "--color-danger"],
        ["--color-warning-foreground", "--color-warning"],
        ["--color-update-foreground", "--color-update"],
        ["--color-user-bubble-foreground", "--color-user-bubble"],
        ["--color-user-bubble-foreground-muted", "--color-user-bubble"],
        ["--color-md-link", "--color-screen"],
        ["--color-md-body", "--color-screen"],
        ["--color-md-code-text", "--color-md-code-bg"],
        ["--color-md-user-fence-text", "--color-md-user-fence-bg"],
        ["--color-thread-selected-foreground", "--color-thread-selected"],
        ["--color-thread-selected-foreground-muted", "--color-thread-selected"],
        ["--color-inline-skill-foreground", "--color-inline-skill-background"],
      ] as const)
        check(v[fg], v[bg]);
      check(v["--color-chevron"], v["--color-grouped-card"], 3);
      check(v["--color-switch-active-thumb"], v["--color-switch-active-track"], 3);
      check(v["--color-switch-inactive-thumb"], v["--color-switch-inactive-track"], 3);
      check(v["--color-primary"], v["--color-grouped-card"], 3);
      for (const [rail, floating] of [
        [true, false],
        [false, true],
        [false, false],
      ] as const) {
        const nav = androidWorkspaceNavigationColors(v, rail, floating);
        check(nav.selectedColor, nav.indicatorColor);
        check(nav.selectedColor, nav.containerColor);
        check(nav.unselectedColor, nav.containerColor);
      }
      const syntax = themeCodePalette(id, scheme);
      expect(syntax.styles).toHaveLength(HIGHLIGHTS_TOKEN_TYPES.length);
      for (const ink of Object.values(syntax.roles)) {
        for (const surface of [
          v["--color-md-code-bg"],
          v["--color-card"],
          v["--color-user-bubble"],
          v["--color-screen"],
          syntax.addBackground,
          syntax.deleteBackground,
        ])
          check(ink, surface);
      }
      const terminal = getMobileTerminalTheme(id, scheme);
      expect(getMobileTerminalTheme(id, scheme)).toBe(terminal);
      check(terminal.cursorForeground, terminal.background);
      check(terminal.foreground, terminal.background);
      check(terminal.mutedForeground, terminal.background);
      expect(terminal.palette).toHaveLength(16);
      expect(terminal.background).toBe(v["--color-screen"]);
      for (const color of terminal.palette.slice(1)) check(color, terminal.background);
    }
  });
});
