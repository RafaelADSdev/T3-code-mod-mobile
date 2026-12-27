import { mixSurface } from "../../../lib/themePresets";
import {
  flattenThemeColor,
  isDarkThemeColor,
  themeAccentWithContrast,
  themeColorContrastRatio,
  themeColorWithAlpha,
  themeColorWithContrast,
  type MobileThemeVariables,
} from "../../../lib/mobileTheme";

// A dark page swallows the native shadow, so the fill alone has to lift the pill off the page
// and off the cards it floats over.
function floatingContainerColor(colors: MobileThemeVariables) {
  const screen = colors["--color-screen"];
  const fill = flattenThemeColor(colors["--color-secondary"], screen);
  if (!isDarkThemeColor(screen)) return fill;
  return themeColorWithContrast(
    fill,
    [screen, flattenThemeColor(colors["--color-grouped-card"], screen)],
    1.25,
  );
}

export function androidWorkspaceNavigationColors(
  colors: MobileThemeVariables,
  rail: boolean,
  floating = false,
) {
  const screen = colors["--color-screen"];
  const header = flattenThemeColor(colors["--color-header"], screen);
  const containerColor = rail
    ? header
    : floating
      ? floatingContainerColor(colors)
      : flattenThemeColor(themeColorWithAlpha(colors["--color-header-foreground"], 0.05), header);
  const primary = colors["--color-primary"];
  const tinted = themeColorWithContrast(
    mixSurface(containerColor, primary, isDarkThemeColor(containerColor) ? 0.24 : 0.16),
    containerColor,
    1.5,
  );
  // A floating bar on mid-gray can become too light for even white labels.
  const indicatorColor =
    isDarkThemeColor(containerColor) && themeColorContrastRatio("#ffffff", tinted) < 4.5
      ? mixSurface(containerColor, "#000000", 0.4)
      : tinted;
  return {
    containerColor,
    indicatorColor,
    selectedColor: themeAccentWithContrast(primary, [indicatorColor, containerColor]),
    unselectedColor: floating
      ? themeColorWithContrast(
          flattenThemeColor(colors["--color-secondary-foreground"], containerColor),
          containerColor,
        )
      : flattenThemeColor(colors["--color-header-foreground"], containerColor),
  };
}
