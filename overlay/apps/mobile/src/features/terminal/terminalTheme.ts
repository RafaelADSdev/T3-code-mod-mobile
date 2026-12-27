import { isThemePreset, mixSurface, themePreset } from "../../lib/themePresets";
import { getMobileThemeRuntimeVariables } from "../../lib/mobileThemeVariables";
import {
  themeAccentWithContrast,
  type MobileThemeId,
  type MobileThemeVariables,
} from "../../lib/mobileTheme";

export type TerminalAppearanceScheme = "light" | "dark";

export interface TerminalTheme {
  readonly background: string;
  readonly foreground: string;
  readonly mutedForeground: string;
  readonly border: string;
  readonly cursorForeground: string;
  readonly cursorBackground: string;
  readonly palette: TerminalPalette;
}

type TerminalPalette = readonly [
  string,
  string,
  string,
  string,
  string,
  string,
  string,
  string,
  string,
  string,
  string,
  string,
  string,
  string,
  string,
  string,
];

// ANSI normal and bright colors stay legible against their actual terminal
// background. The older themes supply semantic roles rather than ANSI seeds.
function ansiColors(
  id: MobileThemeId,
  scheme: TerminalAppearanceScheme,
  v: MobileThemeVariables,
): TerminalPalette {
  const dark = scheme === "dark";
  const seed = isThemePreset(id)
    ? themePreset(id)[scheme]
    : {
        canvas: v["--color-screen"],
        ink: v["--color-foreground"],
        error: v["--color-danger-foreground"],
        success: dark ? "#60d199" : "#077649",
        warning: dark ? "#ffd452" : "#985000",
        info: dark ? "#68cdf2" : "#1159ba",
        keyword: dark ? "#d598ff" : "#782aa3",
        primary: v["--color-primary"],
      };
  const ink = dark ? "#ffffff" : "#000000";
  const readable = (color: string) => themeAccentWithContrast(color, [seed.canvas]);
  const bright = (color: string) => readable(mixSurface(color, ink, 0.21));
  const { error, success, warning, info, keyword, primary } = seed;
  return [
    dark ? seed.canvas : "#111111",
    readable(error),
    readable(success),
    readable(warning),
    readable(info),
    readable(keyword),
    readable(primary),
    readable(seed.ink),
    readable(mixSurface(seed.canvas, seed.ink, 0.6)),
    bright(error),
    bright(success),
    bright(warning),
    bright(info),
    bright(keyword),
    bright(primary),
    ink,
  ];
}

const terminalThemes = new Map<string, TerminalTheme>();

export function getMobileTerminalTheme(
  themeId: MobileThemeId,
  scheme: TerminalAppearanceScheme,
): TerminalTheme {
  const key = `${themeId}:${scheme}`;
  const cached = terminalThemes.get(key);
  if (cached) return cached;
  const colors = getMobileThemeRuntimeVariables(themeId, scheme, "android");
  const background = colors["--color-screen"];
  const theme = {
    palette: ansiColors(themeId, scheme, colors),
    background,
    foreground: colors["--color-foreground"],
    mutedForeground: colors["--color-foreground-muted"],
    border: colors["--color-border"],
    cursorForeground: colors["--color-primary-text"],
    cursorBackground: background,
  };
  terminalThemes.set(key, theme);
  return theme;
}

export function buildGhosttyThemeConfig(theme: TerminalTheme): string {
  const lines = [
    `background = ${theme.background}`,
    `foreground = ${theme.foreground}`,
    `cursor-color = ${theme.cursorForeground}`,
    `cursor-text = ${theme.cursorBackground}`,
  ];

  for (const [index, color] of theme.palette.entries()) {
    lines.push(`palette = ${index}=${color}`);
  }

  return `${lines.join("\n")}\n`;
}
