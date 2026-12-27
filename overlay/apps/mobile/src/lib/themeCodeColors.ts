import { HIGHLIGHTS_THEME_STYLES, HIGHLIGHTS_TOKEN_TYPES } from "./highlights.generated";
import {
  themeAccentWithContrast,
  themeColorWithContrast,
  type MobileThemeAppearance,
  type MobileThemeId,
} from "./mobileTheme";
import { getMobileThemeRuntimeVariables } from "./mobileThemeVariables";
import { isThemePreset, mixSurface, themePreset } from "./themePresets";

const cache = new Map<string, ReturnType<typeof buildCodePalette>>();

function buildCodePalette(id: MobileThemeId, scheme: MobileThemeAppearance) {
  const v = getMobileThemeRuntimeVariables(id, scheme, "android");
  const seed = isThemePreset(id) ? themePreset(id)[scheme] : undefined;
  const dark = scheme === "dark";
  const base = v["--color-md-code-bg"];
  const foreground = v["--color-md-code-text"];
  const added = seed?.success ?? (dark ? "#5ecc71" : "#199f43");
  const removed = seed?.error ?? (dark ? "#ff6762" : "#d52c36");
  const addBackground = mixSurface(base, added, dark ? 0.105 : 0.075);
  const deleteBackground = mixSurface(base, removed, dark ? 0.105 : 0.075);
  const surfaces = [
    base,
    v["--color-thread-canvas"],
    v["--color-card"],
    v["--color-user-bubble"],
    addBackground,
    deleteBackground,
  ];
  const adjust = (color: string) => themeAccentWithContrast(color, surfaces);
  const ink = themeColorWithContrast(foreground, surfaces);
  const roles = {
    ink,
    muted: themeColorWithContrast(v["--color-foreground-muted"], surfaces),
    keyword: adjust(seed?.keyword ?? (dark ? "#ff82ad" : "#b11761")),
    string: adjust(seed?.string ?? (dark ? "#82dca7" : "#057452")),
    constant: adjust(seed?.accent ?? (dark ? "#ffd452" : "#985000")),
    function: adjust(v["--color-primary"]),
    type: adjust(seed?.info ?? (dark ? "#68cdf2" : "#1159ba")),
    added: adjust(added),
    removed: adjust(removed),
  };
  // Use the same ID table and font flags as the native tokenizer. Never
  // retokenize a file just to recolor a line in another appearance.
  const styles = HIGHLIGHTS_THEME_STYLES[scheme].map(([, flags], index) => {
    const name = HIGHLIGHTS_TOKEN_TYPES[index] ?? "";
    const group = name.split(".")[0];
    let color = roles.ink;
    switch (group) {
      case "comment":
      case "hint":
      case "predictive":
        color = roles.muted;
        break;
      case "keyword":
      case "preproc":
      case "tag":
      case "operator":
        color = roles.keyword;
        break;
      case "string":
      case "selector":
      case "attribute":
        color = roles.string;
        break;
      case "number":
      case "constant":
      case "boolean":
      case "enum":
        color = roles.constant;
        break;
      case "function":
      case "title":
      case "constructor":
      case "link_uri":
        color = roles.function;
        break;
      case "type":
      case "namespace":
      case "property":
        color = roles.type;
        break;
      case "diff":
        color = name === "diff.plus" ? roles.added : roles.removed;
        break;
    }
    return [color, flags] as const;
  });
  return { roles, styles, addBackground, deleteBackground };
}

export function themeCodePalette(id: MobileThemeId, scheme: MobileThemeAppearance) {
  const key = `${id}:${scheme}`;
  let result = cache.get(key);
  if (!result) {
    result = buildCodePalette(id, scheme);
    cache.set(key, result);
  }
  return result;
}

export function syntaxStyles(id: MobileThemeId | undefined, scheme: MobileThemeAppearance) {
  if (!id || id === "material-you") return HIGHLIGHTS_THEME_STYLES[scheme];
  return themeCodePalette(id, scheme).styles;
}
