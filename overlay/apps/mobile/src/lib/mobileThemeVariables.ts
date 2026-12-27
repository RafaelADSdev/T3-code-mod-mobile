import defaultThemeVariables from "../../generated-uniwind-default-theme-variables.json";
import {
  DEFAULT_MOBILE_THEME_ID,
  flattenThemeColor,
  getMobileThemeVariables,
  themeColorWithAlpha,
  themeColorWithContrast,
  type MobileThemeAppearance,
  type MobileThemeId,
  type MobileThemeVariables,
} from "./mobileTheme";

const defaults = defaultThemeVariables as Readonly<
  Record<MobileThemeAppearance, MobileThemeVariables>
>;

const CARD_TEXT_ROLES = [
  "--color-foreground-secondary",
  "--color-foreground-muted",
  "--color-placeholder",
  "--color-primary-text",
] as const;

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
  return withVisibleSelection(platformThemeVariables(themeId, appearance, platform));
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

  // Android paints the drawer as the page inside a lighter frame, so dark cards lift off both.
  const screen = variables["--color-screen"];
  const groupedCard =
    appearance === "dark"
      ? themeColorWithContrast(
          variables["--color-grouped-card"],
          [screen, flattenThemeColor(frame, screen)],
          1.2,
        )
      : variables["--color-grouped-card"];
  const readableOnCard = (role: (typeof CARD_TEXT_ROLES)[number]) =>
    [role, themeColorWithContrast(variables[role], groupedCard)] as const;
  return {
    ...variables,
    ...Object.fromEntries(CARD_TEXT_ROLES.map(readableOnCard)),
    "--color-header": frame,
    "--color-header-foreground": variables["--color-drawer-foreground"],
    "--color-drawer": screen,
    "--color-grouped-card": groupedCard,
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
    "--color-md-body": ink,
    "--color-md-strong": ink,
    "--color-md-link": accent,
    "--color-user-bubble": selected,
    "--color-user-bubble-foreground": ink,
    "--color-user-bubble-foreground-muted": secondary,
    "--color-user-bubble-skill-foreground": accent,
  };
}
