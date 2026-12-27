import * as shared from "@t3tools/shared/mobileTheme";
import type { MobileThemeAppearance, MobileThemeVariables } from "@t3tools/shared/mobileTheme";
import type { ThemeColors } from "@t3tools/shared/themePalettes";
import { THEME_PRESET_IDS, isThemePreset, resolveThemePreset, themePreset } from "./themePresets";

// Keep Rafa's additional IDs local to mobile. The upstream desktop and web
// catalogues don't own these IDs or need to generate CSS for them.
export * from "@t3tools/shared/mobileTheme";

export const MOBILE_THEME_IDS = [...shared.MOBILE_THEME_IDS, ...THEME_PRESET_IDS] as const;
export type MobileThemeId = (typeof MOBILE_THEME_IDS)[number];
export type MobileThemeIds = Readonly<Record<MobileThemeAppearance, MobileThemeId>>;
export type StaticThemeId = Exclude<MobileThemeId, "material-you">;

export const MOBILE_THEME_OPTIONS: readonly { id: MobileThemeId; label: string }[] = [
  ...shared.MOBILE_THEME_OPTIONS,
  ...THEME_PRESET_IDS.map((id) => ({ id, label: themePreset(id).label })),
];

function normalizeId(value: unknown): MobileThemeId {
  return typeof value === "string" && (MOBILE_THEME_IDS as readonly string[]).includes(value)
    ? (value as MobileThemeId)
    : shared.DEFAULT_MOBILE_THEME_ID;
}

export function resolveMobileThemeIds(
  preferences: Parameters<typeof shared.resolveMobileThemeIds>[0],
): MobileThemeIds {
  const { themeId, lightThemeId = themeId, darkThemeId = themeId } = preferences;
  return { light: normalizeId(lightThemeId), dark: normalizeId(darkThemeId) };
}

export function createMobileThemeSelectionPatch(
  ids: MobileThemeIds,
  active: MobileThemeAppearance,
  target: MobileThemeAppearance,
  value: MobileThemeId,
) {
  const next = { ...ids, [target]: value };
  return { lightThemeId: next.light, darkThemeId: next.dark, themeId: next[active] };
}

export function createMobileThemePairPatch(value: MobileThemeId) {
  return { lightThemeId: value, darkThemeId: value, themeId: value };
}

export function getMobileThemeColors(
  themeId: StaticThemeId,
  appearance: MobileThemeAppearance,
): ThemeColors {
  return isThemePreset(themeId)
    ? resolveThemePreset(themeId, appearance).colors
    : shared.getMobileThemeColors(themeId, appearance);
}

export function getMobileThemeVariables(
  themeId: StaticThemeId,
  appearance: MobileThemeAppearance,
  overrides?: Partial<MobileThemeVariables> | null,
): MobileThemeVariables {
  if (!isThemePreset(themeId))
    return shared.getMobileThemeVariables(themeId, appearance, overrides);
  const { variables } = resolveThemePreset(themeId, appearance);
  return overrides ? { ...variables, ...overrides } : variables;
}

export function getMobileThemePreviewColors(
  themeId: MobileThemeId,
  appearance: MobileThemeAppearance,
) {
  if (!isThemePreset(themeId)) return shared.getMobileThemePreviewColors(themeId, appearance);
  const { canvas, accent, messageAction } = resolveThemePreset(themeId, appearance).colors;
  return { canvas, accent, messageAction };
}

export function getMobileUniwindThemeName(
  themeId: MobileThemeId,
  appearance: MobileThemeAppearance,
) {
  // Presets supply all colors through ScopedVariables on the base Uniwind
  // appearance, keeping font and layout variants shared across the catalogue.
  return isThemePreset(themeId) ||
    themeId === shared.DEFAULT_MOBILE_THEME_ID ||
    themeId === "material-you"
    ? appearance
    : (`${themeId}-${appearance}` as const);
}
