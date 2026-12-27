import { memo } from "react";
import { View } from "react-native";

import { SymbolView } from "../../../../components/ui/AppSymbol";
import { AppText as Text } from "../../../../components/ui/AppText";
import type {
  MobileThemeAppearance,
  MobileThemeId,
  MobileThemeVariables,
} from "../../../../lib/mobileTheme";
import { themeCodePalette } from "../../../../lib/themeCodeColors";
import { resolveAppearanceTheme, useAppearancePreferences } from "../AppearancePreferencesProvider";

export type SwatchProps = {
  readonly themeId: MobileThemeId;
  readonly appearance: MobileThemeAppearance;
  readonly label: string;
};

function previewInk(
  id: MobileThemeId,
  appearance: MobileThemeAppearance,
  colors: MobileThemeVariables,
) {
  if (id === "material-you") {
    return {
      keyword: colors["--color-primary-text"],
      string: colors["--color-md-link"],
      constant: colors["--color-foreground-muted"],
      type: colors["--color-primary-text"],
    };
  }
  return themeCodePalette(id, appearance).roles;
}

// A miniature chat uses the same colors as the screen, even when previewing the
// opposite appearance. Its contents are decorative; the button owns the label.
export const ThemeSwatch = memo(function ThemeSwatch({ themeId, appearance, label }: SwatchProps) {
  const { systemColorPalettes } = useAppearancePreferences();
  const v = resolveAppearanceTheme(themeId, appearance, systemColorPalettes);
  const ink = previewInk(themeId, appearance, v);
  return (
    <View
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden
      style={{ overflow: "hidden", backgroundColor: v["--color-screen"], borderRadius: 13 }}
    >
      <View style={{ paddingHorizontal: 12, paddingTop: 10, gap: 7 }}>
        <View style={{ flexDirection: "row", justifyContent: "flex-end" }}>
          <View
            style={{
              backgroundColor: v["--color-user-bubble"],
              width: "55%",
              borderRadius: 9,
              borderBottomRightRadius: 3,
              paddingHorizontal: 10,
              height: 18,
              justifyContent: "center",
            }}
          >
            <View
              style={{
                height: 3,
                borderRadius: 2,
                backgroundColor: v["--color-user-bubble-foreground"],
                opacity: 0.65,
              }}
            />
          </View>
        </View>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
          <View
            style={{
              flex: 1,
              gap: 5,
              backgroundColor: v["--color-md-code-bg"],
              paddingHorizontal: 8,
              paddingVertical: 7,
              borderRadius: 7,
            }}
          >
            <View style={{ flexDirection: "row", gap: 4 }}>
              <View
                style={{ height: 4, borderRadius: 2, width: "25%", backgroundColor: ink.keyword }}
              />
              <View
                style={{ height: 4, borderRadius: 2, width: "33%", backgroundColor: ink.type }}
              />
              <View
                style={{ height: 4, borderRadius: 2, width: "16%", backgroundColor: ink.constant }}
              />
            </View>
            <View style={{ flexDirection: "row", gap: 4, paddingLeft: 7 }}>
              <View
                style={{ height: 4, borderRadius: 2, width: "17%", backgroundColor: ink.type }}
              />
              <View
                style={{ height: 4, borderRadius: 2, width: "48%", backgroundColor: ink.string }}
              />
            </View>
          </View>
          <View
            style={{
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: v["--color-primary"],
              height: 22,
              width: 22,
              borderRadius: 11,
            }}
          >
            <SymbolView name="arrow.up" size={14} tintColor={v["--color-primary-foreground"]} />
          </View>
        </View>
      </View>
      <Text
        className="font-t3-medium"
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.78}
        style={{
          color: v["--color-foreground"],
          fontSize: 15,
          lineHeight: 20,
          marginHorizontal: 12,
          marginVertical: 9,
        }}
      >
        {label}
      </Text>
    </View>
  );
});

// A JavaScript expression, not a translated sentence.
const codeSample = { declaration: "const ", assignment: "theme = " } as const;

export function ThemeCodeSample({ themeId, appearance, label }: SwatchProps) {
  const { systemColorPalettes, monoFontFamily } = useAppearancePreferences();
  const v = resolveAppearanceTheme(themeId, appearance, systemColorPalettes);
  const ink = previewInk(themeId, appearance, v);
  return (
    <View
      style={{
        backgroundColor: v["--color-md-code-bg"],
        borderColor: v["--color-border"],
        borderWidth: 1,
        borderRadius: 14,
        paddingHorizontal: 14,
        minHeight: 50,
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
      }}
    >
      <SymbolView
        name="chevron.left.forwardslash.chevron.right"
        size={19}
        tintColor={v["--color-primary-text"]}
      />
      <Text
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.74}
        style={{
          flex: 1,
          fontFamily: monoFontFamily,
          fontSize: 14,
          color: v["--color-md-code-text"],
        }}
      >
        <Text style={{ color: ink.keyword, fontFamily: monoFontFamily }}>
          {codeSample.declaration}
        </Text>
        {codeSample.assignment}
        <Text style={{ color: ink.string, fontFamily: monoFontFamily }}>{`"${label}"`}</Text>
      </Text>
    </View>
  );
}
