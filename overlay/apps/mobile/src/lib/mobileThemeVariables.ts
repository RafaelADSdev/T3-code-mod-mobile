import { mixSurface } from "./themePresets";
import defaultThemeVariables from "../../generated-uniwind-default-theme-variables.json";
import {
  DEFAULT_MOBILE_THEME_ID,
  flattenThemeColor,
  getMobileThemeVariables,
  themeAccentWithContrast,
  themeColorWithAlpha,
  themeColorWithContrast,
  type MobileThemeAppearance,
  type MobileThemeId,
  type MobileThemeVariables,
} from "./mobileTheme";

const defaults = defaultThemeVariables as Readonly<
  Record<MobileThemeAppearance, MobileThemeVariables>
>;

const runtimeVariables = new Map<string, MobileThemeVariables>();

// A selected row in a sidebar sits on the drawer, so it must stay visible there with its labels.
function withVisibleSelection(variables: MobileThemeVariables): MobileThemeVariables {
  const selected = themeColorWithContrast(
    flattenThemeColor(variables["--color-thread-selected"], variables["--color-drawer"]),
    flattenThemeColor(variables["--color-drawer"], variables["--color-screen"]),
    1.2,
  );
  return {
    ...variables,
    "--color-thread-selected": selected,
    "--color-thread-selected-foreground": themeColorWithContrast(
      variables["--color-thread-selected-foreground"],
      selected,
    ),
    "--color-thread-selected-foreground-muted": themeColorWithContrast(
      variables["--color-thread-selected-foreground-muted"],
      selected,
    ),
  };
}

export function getMobileThemeRuntimeVariables(
  themeId: MobileThemeId,
  appearance: MobileThemeAppearance,
  platform: string,
): MobileThemeVariables {
  const key = `${platform}:${themeId}:${appearance}`;
  let variables = runtimeVariables.get(key);
  if (!variables) {
    const base = platformThemeVariables(themeId, appearance, platform);
    variables = withVisibleSelection(
      platform === "android" ? androidColors(base, appearance) : base,
    );
    runtimeVariables.set(key, variables);
  }
  return variables;
}

function platformThemeVariables(
  themeId: MobileThemeId,
  appearance: MobileThemeAppearance,
  platform: string,
): MobileThemeVariables {
  if (platform === "android" && themeId === DEFAULT_MOBILE_THEME_ID) {
    return androidWorkspaceColors(appearance);
  }
  const usesDefaultPalette = themeId === DEFAULT_MOBILE_THEME_ID || themeId === "material-you";
  const variables = usesDefaultPalette
    ? defaults[appearance]
    : getMobileThemeVariables(themeId, appearance);
  const frame = themeColorWithAlpha(
    variables[usesDefaultPalette ? "--color-row-hover" : "--color-drawer"],
    1,
  );
  if (platform === "ios" && usesDefaultPalette && appearance === "light") {
    return {
      ...variables,
      "--color-header": frame,
      "--color-header-foreground": variables["--color-drawer-foreground"],
      "--color-drawer": frame,
      "--color-drawer-foreground-muted": variables["--color-foreground-muted"],
    };
  }
  if (platform !== "android") return variables;

  return {
    ...variables,
    "--color-header": frame,
    "--color-header-foreground": variables["--color-drawer-foreground"],
    "--color-drawer": variables["--color-screen"],
  };
}

// Check the surfaces the Android shell actually paints, including the raised
// drawer and composer. Material You overlays its live system colors afterwards.
function androidColors(
  v: MobileThemeVariables,
  appearance: MobileThemeAppearance,
): MobileThemeVariables {
  const dark = appearance === "dark";
  const screen = v["--color-screen"];
  const header = flattenThemeColor(v["--color-header"], screen);
  const grouped = themeColorWithContrast(
    v["--color-grouped-card"],
    [screen, header, v["--color-sheet-solid"]],
    dark ? 1.205 : 1.03,
  );
  const surfaces = [
    screen,
    header,
    grouped,
    v["--color-card"],
    v["--color-card-alt"],
    v["--color-secondary"],
    v["--color-sheet-solid"],
    v["--color-input"],
  ];
  const action = themeAccentWithContrast(v["--color-primary"], surfaces, 3.05);
  const onAction = themeColorWithContrast(v["--color-primary-foreground"], action);
  const label = themeAccentWithContrast(action, surfaces);
  const muted = themeColorWithContrast(v["--color-foreground-muted"], surfaces);
  const message = flattenThemeColor(v["--color-user-bubble"], screen);
  const messageInk = themeColorWithContrast(v["--color-user-bubble-foreground"], message);
  const inlineCode = mixSurface(message, messageInk, 0.065);
  const fence = mixSurface(message, screen, 0.6);
  const codeBg = v["--color-md-code-bg"];
  const chip = flattenThemeColor(v["--color-inline-skill-background"], screen);
  const hover = flattenThemeColor(v["--color-thread-hover"], screen);
  return {
    ...v,
    "--color-status-bar": header,
    "--color-grouped-card": grouped,
    "--color-foreground": themeColorWithContrast(v["--color-foreground"], surfaces),
    "--color-foreground-muted": muted,
    "--color-foreground-secondary": themeColorWithContrast(
      v["--color-foreground-secondary"],
      surfaces,
    ),
    "--color-placeholder": themeColorWithContrast(v["--color-placeholder"], surfaces),
    "--color-drawer-foreground-muted": themeColorWithContrast(
      v["--color-drawer-foreground-muted"],
      [screen, hover],
    ),
    "--color-primary": action,
    "--color-primary-foreground": onAction,
    "--color-primary-text": label,
    "--color-prominent-action": action,
    "--color-prominent-action-foreground": onAction,
    "--color-switch-active-track": action,
    "--color-switch-active-thumb": onAction,
    "--color-switch-inactive-thumb": themeColorWithContrast(
      muted,
      v["--color-switch-inactive-track"],
      3.05,
    ),
    "--color-focus": action,
    "--color-chevron": themeColorWithContrast(
      flattenThemeColor(v["--color-chevron"], grouped),
      surfaces,
      3.05,
    ),
    "--color-md-link": label,
    "--color-md-code-text": themeColorWithContrast(v["--color-md-code-text"], codeBg),
    "--color-md-user-code-bg": inlineCode,
    "--color-md-user-code-text": themeColorWithContrast(messageInk, inlineCode),
    "--color-md-user-fence-bg": fence,
    "--color-md-user-fence-text": themeColorWithContrast(messageInk, fence),
    "--color-user-bubble-foreground": messageInk,
    "--color-user-bubble-foreground-muted": themeColorWithContrast(
      flattenThemeColor(v["--color-user-bubble-foreground-muted"], message),
      message,
    ),
    "--color-user-bubble-skill-foreground": themeAccentWithContrast(
      v["--color-user-bubble-skill-foreground"],
      [message],
    ),
    "--color-inline-skill-foreground": themeAccentWithContrast(
      v["--color-inline-skill-foreground"],
      [chip],
    ),
  };
}

function androidWorkspaceColors(appearance: MobileThemeAppearance): MobileThemeVariables {
  const dark = appearance === "dark";
  const canvas = dark ? "#17151b" : "#f8f8fb";
  const header = dark ? "#211d27" : "#edeaf4";
  const surface = dark ? "#312c36" : "#f0edf5";
  const ink = dark ? "#f4eff7" : "#251b29";
  const secondary = dark ? "#d7cddf" : "#504657";
  const muted = dark ? "#bcb3c3" : "#6d6672";
  const line = dark ? "#514957" : "#d2ccd8";
  const divider = dark ? "#39333f" : "#e1dce6";
  const accent = dark ? "#f39ecf" : "#a42a7b";
  const onAccent = dark ? "#38112c" : "#ffffff";
  const selected = dark ? "#46283f" : "#ebd4e5";
  const hover = dark ? "#342c39" : "#e8e3ed";
  return {
    ...defaults[appearance],
    "--color-screen": canvas,
    "--color-sheet": themeColorWithAlpha(canvas, 0.98),
    "--color-sheet-solid": canvas,
    "--color-thread-canvas": canvas,
    "--color-card": surface,
    "--color-card-alt": canvas,
    "--color-grouped-card": surface,
    "--color-card-translucent": themeColorWithAlpha(surface, 0.9),
    "--color-header": header,
    "--color-header-border": divider,
    "--color-status-bar": header,
    "--color-drawer": canvas,
    "--color-drawer-border": line,
    "--color-drawer-foreground": ink,
    "--color-drawer-foreground-muted": muted,
    "--color-header-foreground": ink,
    "--color-foreground": ink,
    "--color-foreground-secondary": secondary,
    "--color-foreground-muted": muted,
    "--color-foreground-tertiary": muted,
    "--color-wordmark": ink,
    "--color-icon": ink,
    "--color-icon-muted": muted,
    "--color-icon-subtle": muted,
    "--color-chevron": muted,
    "--color-border": line,
    "--color-border-subtle": divider,
    "--color-separator": divider,
    "--color-subtle": hover,
    "--color-subtle-strong": line,
    "--color-row-hover": hover,
    "--color-thread-hover": hover,
    "--color-thread-selected": selected,
    "--color-thread-selected-foreground": ink,
    "--color-thread-selected-foreground-muted": secondary,
    "--color-composer-panel": canvas,
    "--color-composer-surface": surface,
    "--color-composer-border": line,
    "--color-input": surface,
    "--color-input-border": line,
    "--color-sidebar-search": surface,
    "--color-placeholder": muted,
    "--color-primary": accent,
    "--color-primary-text": accent,
    "--color-primary-foreground": onAccent,
    "--color-prominent-action": accent,
    "--color-prominent-action-foreground": onAccent,
    "--color-secondary": surface,
    "--color-secondary-foreground": ink,
    "--color-secondary-border": line,
    "--color-switch-active-track": accent,
    "--color-switch-active-thumb": onAccent,
    "--color-switch-inactive-track": line,
    "--color-focus": accent,
    "--color-md-code-bg": dark ? "#211e28" : "#efecf5",
    "--color-md-code-text": ink,
    "--color-md-blockquote-bg": surface,
    "--color-md-blockquote-border": accent,
    "--color-md-hr": divider,
    "--color-inline-skill-background": selected,
    "--color-inline-skill-border": themeColorWithAlpha(accent, 0.45),
    "--color-inline-skill-foreground": accent,
    "--color-glass-surface": themeColorWithAlpha(surface, 0.8),
    "--color-glass-fallback": themeColorWithAlpha(surface, 0.94),
    "--color-glass-tint": themeColorWithAlpha(surface, 0.22),
    "--color-md-body": ink,
    "--color-md-strong": ink,
    "--color-md-link": accent,
    "--color-user-bubble": selected,
    "--color-user-bubble-foreground": ink,
    "--color-user-bubble-foreground-muted": secondary,
    "--color-user-bubble-skill-foreground": accent,
  };
}
