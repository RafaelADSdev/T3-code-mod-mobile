import { msg, useGT, useMessages, type Msg } from "gt-react-native";
import { useState } from "react";
import { Pressable, View, useWindowDimensions } from "react-native";

import { SymbolView } from "../../../../components/ui/AppSymbol";
import { AppText as Text } from "../../../../components/ui/AppText";
import {
  MOBILE_THEME_OPTIONS,
  type MobileThemeAppearance,
  type MobileThemeMode,
} from "../../../../lib/mobileTheme";
import type { MessageResolver } from "../../../../i18n/messages";
import type { ThemeOption } from "../../../../lib/themeCatalog";
import { useAppearancePreferences } from "../AppearancePreferencesProvider";
import { ThemeGallery } from "./ThemeGallery";
import { ThemeSwatch } from "./ThemeSwatch";

const THEME_NAMES: Readonly<Record<string, string | Msg>> = {
  grove: msg({ context: "color theme name" })`Grove`,
  ocean: msg({ context: "color theme name" })`Ocean`,
  ember: msg({ context: "color theme name" })`Ember`,
  iris: msg({ context: "color theme name" })`Iris`,
};

function themeName(
  theme: { readonly id: string; readonly label: string },
  resolve: MessageResolver,
) {
  const name = THEME_NAMES[theme.id];
  return name === undefined ? theme.label : resolve(name);
}

const APPEARANCE_MODES: ReadonlyArray<{
  readonly id: MobileThemeMode;
  readonly label: string | Msg;
}> = [
  { id: "system", label: msg({ context: "appearance follows the system" })`System` },
  { id: "light", label: msg({ context: "light appearance" })`Light` },
  { id: "dark", label: msg({ context: "dark appearance" })`Dark` },
];

export function ThemeAppearanceSection() {
  const gt = useGT();
  const m = useMessages();
  const {
    isReady,
    setThemeMode,
    themeIds,
    themeMode,
    themeVariables: v,
  } = useAppearancePreferences();
  const [editing, setEditing] = useState<MobileThemeAppearance | null>(null);
  const { width, fontScale } = useWindowDimensions();
  const compact = width / fontScale < 300;
  const name = (item: ThemeOption) => themeName(item, m);
  return (
    <View style={{ gap: 20 }}>
      <View style={{ gap: 9 }}>
        <Text
          className="font-t3-medium"
          style={{ fontSize: 14, color: v["--color-foreground-muted"], paddingHorizontal: 3 }}
        >{gt`Color scheme`}</Text>
        <View
          accessibilityRole="radiogroup"
          style={{
            flexDirection: compact ? "column" : "row",
            backgroundColor: v["--color-grouped-card"],
            borderRadius: 17,
            padding: 4,
          }}
        >
          {APPEARANCE_MODES.map((mode) => {
            const selected = mode.id === themeMode;
            const label = m(mode.label);
            return (
              <Pressable
                key={mode.id}
                disabled={!isReady}
                accessibilityRole="radio"
                accessibilityLabel={gt`${{ mode: label }} appearance`}
                accessibilityState={{ checked: selected, disabled: !isReady }}
                onPress={() => setThemeMode(mode.id)}
                style={({ pressed }) => ({
                  flex: compact ? undefined : 1,
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "center",
                  minHeight: 44,
                  gap: 4,
                  backgroundColor: selected ? v["--color-primary"] : "transparent",
                  borderRadius: 13,
                  opacity: pressed ? 0.7 : 1,
                })}
              >
                {selected ? (
                  <SymbolView
                    name="checkmark"
                    size={16}
                    tintColor={v["--color-primary-foreground"]}
                  />
                ) : null}
                <Text
                  className="font-t3-medium"
                  style={{
                    color: selected ? v["--color-primary-foreground"] : v["--color-foreground"],
                    fontSize: 14,
                    flexShrink: 1,
                    textAlign: "center",
                  }}
                >
                  {label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>
      <View style={{ gap: 9 }}>
        <Text
          className="font-t3-medium"
          style={{ fontSize: 14, color: v["--color-foreground-muted"], paddingHorizontal: 3 }}
        >{gt`Themes`}</Text>
        <View style={{ flexDirection: compact ? "column" : "row", gap: 12 }}>
          {(["light", "dark"] as const).map((appearance) => {
            const themeId = themeIds[appearance];
            const label = name(MOBILE_THEME_OPTIONS.find((item) => item.id === themeId)!);
            return (
              <Pressable
                key={appearance}
                accessibilityRole="button"
                disabled={!isReady}
                accessibilityLabel={
                  appearance === "light"
                    ? gt`${{ theme: label }} light theme`
                    : gt`${{ theme: label }} dark theme`
                }
                onPress={() => setEditing(appearance)}
                style={({ pressed }) => ({
                  flex: compact ? undefined : 1,
                  minWidth: 0,
                  gap: 6,
                  backgroundColor: v["--color-grouped-card"],
                  borderWidth: 1,
                  borderColor: v["--color-border"],
                  padding: 6,
                  borderRadius: 19,
                  opacity: pressed ? 0.75 : 1,
                })}
              >
                <ThemeSwatch themeId={themeId} appearance={appearance} label={label} />
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    paddingHorizontal: 6,
                    minHeight: 34,
                    gap: 7,
                  }}
                >
                  <SymbolView
                    name={appearance === "light" ? "sun.max" : "moon"}
                    size={17}
                    tintColor={v["--color-primary-text"]}
                  />
                  <Text
                    className="font-t3-medium"
                    style={{ flex: 1, fontSize: 14, color: v["--color-foreground"] }}
                  >
                    {m(APPEARANCE_MODES.find((mode) => mode.id === appearance)!.label)}
                  </Text>
                  <SymbolView
                    name="chevron.right"
                    size={16}
                    tintColor={v["--color-foreground-muted"]}
                  />
                </View>
              </Pressable>
            );
          })}
        </View>
      </View>
      {editing ? (
        <ThemeGallery appearance={editing} name={name} onClose={() => setEditing(null)} />
      ) : null}
    </View>
  );
}
