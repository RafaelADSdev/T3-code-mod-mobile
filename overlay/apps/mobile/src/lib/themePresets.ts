import {
  createMobileThemeVariables,
  flattenThemeColor,
  themeAccentWithContrast,
  themeColorContrastRatio,
  themeColorWithAlpha,
  themeColorWithContrast,
  type MobileThemeAppearance,
  type MobileThemeVariables,
} from "@t3tools/shared/mobileTheme";
import type { ThemeColors } from "@t3tools/shared/themePalettes";

import presets from "./themePresets.json";

export type ThemePresetId = keyof typeof presets;
export const THEME_PRESET_IDS = Object.keys(presets) as ThemePresetId[];
export function isThemePreset(id: string): id is ThemePresetId {
  return Object.hasOwn(presets, id);
}

export function themePreset(id: ThemePresetId) {
  return presets[id];
}

export function mixSurface(surface: string, ink: string, amount: number) {
  return flattenThemeColor(themeColorWithAlpha(ink, amount), surface);
}

export function contrastingInk(background: string) {
  return themeColorContrastRatio("#ffffff", background) >= 4.5 ? "#ffffff" : "#000000";
}

// Derive raised surfaces from the palette's ink. Preserve the exact base color
// (including true black) and reserve high chroma for actions and selected rows.
function buildPreset(id: ThemePresetId, appearance: MobileThemeAppearance) {
  const seed = presets[id][appearance];
  const dark = appearance === "dark";
  const { canvas, ink } = seed;
  const tint = (amount: number) => mixSurface(canvas, ink, amount);
  const chrome = tint(dark ? 0.042 : 0.046);
  const surface = tint(dark ? 0.087 : 0.065);
  const raised = tint(dark ? 0.124 : 0.094);
  const grouped = themeColorWithContrast(surface, [canvas, chrome], dark ? 1.21 : 1.05);
  const surfaces = [canvas, chrome, surface, raised, grouped];
  const text = themeColorWithContrast(ink, surfaces, 5.5);
  const textMuted = themeColorWithContrast(tint(0.72), surfaces);
  const action = themeAccentWithContrast(seed.primary, surfaces, 3.05);
  const onAction = contrastingInk(action);
  const secondaryInk = themeAccentWithContrast(seed.accent, surfaces);
  const border = tint(dark ? 0.24 : 0.21);
  const input = tint(dark ? 0.38 : 0.34);
  const hover = mixSurface(canvas, action, dark ? 0.13 : 0.075);
  const selection = themeColorWithContrast(
    mixSurface(canvas, action, dark ? 0.24 : 0.14),
    canvas,
    1.21,
  );
  const message = mixSurface(canvas, action, dark ? 0.21 : 0.11);
  const code = dark ? mixSurface(surface, "#000000", 0.38) : tint(0.05);
  const status = (color: string) => {
    const fill = mixSurface(canvas, color, dark ? 0.15 : 0.105);
    return { fill, label: themeAccentWithContrast(color, [...surfaces, fill]) };
  };
  const error = status(seed.error);
  const warning = status(seed.warning);
  const update = status(seed.success);
  const colors: ThemeColors = {
    canvas,
    chrome,
    toolbar: chrome,
    toolbarForeground: text,
    toolbarBorder: border,
    toolbarControl: surface,
    toolbarControlForeground: text,
    toolbarControlHover: hover,
    surface,
    surfaceRaised: raised,
    surfaceOverlay: raised,
    text,
    textMuted,
    border,
    input,
    focus: action,
    accent: secondaryInk,
    accentForeground: contrastingInk(secondaryInk),
    secondary: raised,
    secondaryForeground: text,
    muted: surface,
    mutedForeground: textMuted,
    placeholder: textMuted,
    secondaryLabel: textMuted,
    iconMuted: textMuted,
    error: seed.error,
    errorForeground: error.label,
    errorSurface: error.fill,
    warning: seed.warning,
    warningForeground: warning.label,
    warningSurface: warning.fill,
    update: seed.success,
    updateForeground: update.label,
    updateSurface: update.fill,
    accentSurface: selection,
    accentSurfaceForeground: themeAccentWithContrast(seed.accent, [selection]),
    messageSurface: message,
    messageForeground: themeColorWithContrast(text, message),
    messageAction: action,
    messageActionForeground: onAction,
    messageActionHover: mixSurface(action, onAction, 0.09),
    codeBackground: code,
    codeForeground: themeColorWithContrast(text, code),
    searchMatchBackground: warning.fill,
    searchMatchForeground: warning.label,
    searchMatchActiveBackground: action,
    searchMatchActiveForeground: onAction,
    sidebar: chrome,
    sidebarForeground: text,
    sidebarMutedForeground: textMuted,
    sidebarControlSurface: surface,
    sidebarRowHover: hover,
    sidebarRowActive: selection,
    sidebarRowSelected: selection,
    sidebarBorder: border,
    terminalBackground: canvas,
    terminalForeground: text,
    terminalCursor: action,
    terminalSelection: selection,
    terminalScrollbar: border,
    terminalScrollbarHover: textMuted,
  };
  const variables: MobileThemeVariables = {
    ...createMobileThemeVariables(colors, appearance, grouped, [action, onAction]),
    "--color-md-link": themeAccentWithContrast(seed.primary, [canvas, surface]),
    "--color-user-bubble-foreground-muted": themeColorWithContrast(textMuted, message),
    "--color-switch-inactive-thumb": themeColorWithContrast(textMuted, raised, 3),
    "--color-composer-border": input,
    "--color-status-bar": chrome,
  };
  return { colors, variables };
}

// The catalogue and all appearance roles are static. Compute each pair once on
// demand, so scrolling the chooser never redoes contrast searches for a card.
const cache = new Map<string, ReturnType<typeof buildPreset>>();
export function resolveThemePreset(id: ThemePresetId, appearance: MobileThemeAppearance) {
  const key = `${id}:${appearance}`;
  let resolved = cache.get(key);
  if (!resolved) {
    resolved = buildPreset(id, appearance);
    cache.set(key, resolved);
  }
  return resolved;
}
