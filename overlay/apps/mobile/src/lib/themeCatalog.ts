import { MOBILE_THEME_OPTIONS, type MobileThemeId } from "./mobileTheme";
import { isThemePreset, themePreset } from "./themePresets";

export const THEME_SOURCES = ["all", "rafa", "opencode", "t3"] as const;
export type ThemeSource = (typeof THEME_SOURCES)[number];
export type ThemeOption = (typeof MOBILE_THEME_OPTIONS)[number];

function source(id: MobileThemeId): Exclude<ThemeSource, "all"> {
  if (!isThemePreset(id)) return "t3";
  return themePreset(id).source === "rafa" ? "rafa" : "opencode";
}

function normalized(text: string) {
  return text
    .trim()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[\s'’-]/gu, "");
}

// Pin the saved theme rather than the tentative choice. Tapping a preview must
// not move the grid under the user's finger.
export function availableThemes(
  current: MobileThemeId,
  systemColors: boolean,
  name: (item: ThemeOption) => string,
) {
  return MOBILE_THEME_OPTIONS.filter(({ id }) => id !== "material-you" || systemColors)
    .map((item) => {
      const family = source(item.id);
      const label = name(item);
      return {
        id: item.id,
        label,
        family,
        terms: [label, item.label, family === "rafa" ? "Rafa Code" : family].map(normalized),
      };
    })
    .sort(
      (a, b) =>
        Number(b.id === current) - Number(a.id === current) ||
        THEME_SOURCES.indexOf(a.family) - THEME_SOURCES.indexOf(b.family),
    );
}

export function filterThemes(
  catalog: ReturnType<typeof availableThemes>,
  filter: ThemeSource,
  query: string,
) {
  const term = normalized(query);
  return catalog.filter(
    ({ family, terms }) =>
      (filter === "all" || filter === family) && terms.some((value) => value.includes(term)),
  );
}
