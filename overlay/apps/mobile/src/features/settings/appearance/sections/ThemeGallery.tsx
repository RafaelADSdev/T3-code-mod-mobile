import { LegendList, type LegendListRef } from "@legendapp/list/react-native";
import { NativeScrollView } from "../../../../native/NativeScrollViewMarker";
import { ScopedVariables } from "uniwind";
import { useGT } from "gt-react-native";
import { useMemo, useRef, useState } from "react";
import {
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  View,
  useWindowDimensions,
} from "react-native";
import { useReducedMotion } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { SymbolView } from "../../../../components/ui/AppSymbol";
import { AppText as Text, AppTextInput } from "../../../../components/ui/AppText";
import type { MobileThemeAppearance, MobileThemeId } from "../../../../lib/mobileTheme";
import {
  availableThemes,
  filterThemes,
  THEME_SOURCES,
  type ThemeSource,
  type ThemeOption,
} from "../../../../lib/themeCatalog";
import { resolveAppearanceTheme, useAppearancePreferences } from "../AppearancePreferencesProvider";
import { ThemeCodeSample, ThemeSwatch } from "./ThemeSwatch";

export function ThemeGallery({
  appearance,
  name,
  onClose,
}: {
  readonly appearance: MobileThemeAppearance;
  readonly name: (item: ThemeOption) => string;
  readonly onClose: () => void;
}) {
  const gt = useGT();
  const {
    themeIds,
    isReady,
    systemColorPalettes,
    systemColorsAvailable,
    setThemeIdForAppearance,
    setThemeIdForBothAppearances,
  } = useAppearancePreferences();
  const saved = themeIds[appearance];
  const [draft, setDraft] = useState<MobileThemeId>(saved);
  const v = useMemo(
    () => resolveAppearanceTheme(draft, appearance, systemColorPalettes),
    [draft, appearance, systemColorPalettes],
  );
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<ThemeSource>("all");
  const list = useRef<LegendListRef>(null);
  const reduceMotion = useReducedMotion();
  const insets = useSafeAreaInsets();
  const { width, height, fontScale } = useWindowDimensions();
  const short = height < 510;
  const columns = Math.min(
    4,
    Math.max(
      1,
      Math.floor((width - insets.left - insets.right - 22) / (140 * Math.max(1, fontScale))),
    ),
  );
  const options = useMemo(
    () => availableThemes(saved, systemColorsAvailable, name),
    [saved, systemColorsAvailable, name],
  );
  const filtered = useMemo(() => filterThemes(options, filter, query), [options, filter, query]);
  const selected = options.find((item) => item.id === draft);
  const heading = appearance === "light" ? gt`Light theme` : gt`Dark theme`;
  const labels = { all: gt`All themes`, rafa: "Rafa Code", opencode: "OpenCode", t3: "T3" };
  const resetScroll = () => list.current?.scrollToOffset({ offset: 0, animated: false });
  const changeQuery = (value: string) => {
    setQuery(value);
    resetScroll();
  };
  const apply = (both: boolean) => {
    if (!isReady || !selected) return;
    if (both) setThemeIdForBothAppearances(selected.id);
    else setThemeIdForAppearance(appearance, selected.id);
    onClose();
  };
  const disabled = !selected || !isReady || filtered.length === 0;
  const buttonRow = width / fontScale > 300;
  return (
    <Modal
      visible
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={onClose}
      animationType={reduceMotion ? "none" : "slide"}
      presentationStyle="fullScreen"
    >
      <StatusBar barStyle={appearance === "dark" ? "light-content" : "dark-content"} />
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{
          flex: 1,
          paddingTop: insets.top,
          paddingLeft: insets.left,
          paddingRight: insets.right,
          backgroundColor: v["--color-screen"],
        }}
      >
        <View style={{ width: "100%", maxWidth: 860, flex: 1, alignSelf: "center" }}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              paddingLeft: 19,
              paddingRight: 9,
              minHeight: short ? 44 : 58,
              gap: 10,
            }}
          >
            <SymbolView
              name={appearance === "light" ? "sun.max" : "moon"}
              size={23}
              tintColor={v["--color-primary-text"]}
            />
            <Text
              className="font-t3-bold"
              accessibilityRole="header"
              style={{ color: v["--color-foreground"], fontSize: 21, flex: 1 }}
            >
              {heading}
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={gt`Close`}
              onPress={onClose}
              style={({ pressed }) => ({
                height: 44,
                width: 44,
                alignItems: "center",
                justifyContent: "center",
                opacity: pressed ? 0.6 : 1,
              })}
            >
              <SymbolView name="xmark" size={22} tintColor={v["--color-foreground"]} />
            </Pressable>
          </View>
          <View
            style={{
              marginHorizontal: 16,
              flexDirection: "row",
              alignItems: "center",
              paddingLeft: 14,
              borderRadius: 14,
              borderWidth: 1,
              borderColor: v["--color-border"],
              backgroundColor: v["--color-input"],
            }}
          >
            <SymbolView
              name="magnifyingglass"
              size={19}
              tintColor={v["--color-foreground-muted"]}
            />
            <ScopedVariables variables={v}>
              <AppTextInput
                className="min-h-11 flex-1 border-0 bg-transparent py-2 pl-2.5"
                style={{ flex: 1, minHeight: 44, borderWidth: 0, color: v["--color-foreground"] }}
                accessibilityLabel={gt`Search themes`}
                placeholder={gt`Search themes`}
                autoCapitalize="none"
                autoCorrect={false}
                value={query}
                returnKeyType="search"
                onChangeText={changeQuery}
              />
            </ScopedVariables>
            {query.length > 0 ? (
              <Pressable
                accessibilityLabel={gt`Clear search`}
                accessibilityRole="button"
                onPress={() => changeQuery("")}
                style={{ height: 44, width: 44, justifyContent: "center", alignItems: "center" }}
              >
                <SymbolView
                  name="xmark.circle.fill"
                  size={20}
                  tintColor={v["--color-icon-muted"]}
                />
              </Pressable>
            ) : null}
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            style={{ flexGrow: 0, flexShrink: 0 }}
            contentContainerStyle={{ paddingHorizontal: 16, gap: 18 }}
          >
            {THEME_SOURCES.map((source) => {
              const active = source === filter;
              return (
                <Pressable
                  key={source}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: active }}
                  onPress={() => {
                    setFilter(source);
                    resetScroll();
                  }}
                  style={{
                    minHeight: 46,
                    minWidth: 44,
                    justifyContent: "center",
                    alignItems: "center",
                    borderBottomWidth: 2,
                    borderBottomColor: active ? v["--color-primary"] : "transparent",
                  }}
                >
                  <Text
                    className="font-t3-medium"
                    style={{
                      color: active ? v["--color-primary-text"] : v["--color-foreground-muted"],
                      fontSize: 14,
                    }}
                  >
                    {labels[source]}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
          <LegendList
            renderScrollComponent={NativeScrollView}
            ref={list}
            key={columns}
            numColumns={columns}
            data={filtered}
            extraData={{ draft, appearance, v }}
            style={{ flex: 1 }}
            contentContainerStyle={{ padding: 10, paddingTop: 8 }}
            keyboardDismissMode="on-drag"
            keyboardShouldPersistTaps="handled"
            estimatedItemSize={118}
            recycleItems
            keyExtractor={(item) => item.id}
            ListEmptyComponent={
              <Text
                accessibilityLiveRegion="polite"
                style={{ color: v["--color-foreground-muted"], textAlign: "center", padding: 24 }}
              >{gt`No results`}</Text>
            }
            renderItem={({ item }) => {
              const checked = item.id === draft;
              return (
                <View style={{ padding: 4 }}>
                  <Pressable
                    accessibilityRole="radio"
                    accessibilityState={{ checked }}
                    accessibilityLabel={gt`${{ theme: item.label }} theme`}
                    onPress={() => {
                      Keyboard.dismiss();
                      setDraft(item.id);
                    }}
                    style={({ pressed }) => ({
                      opacity: pressed ? 0.78 : 1,
                      borderRadius: 17,
                      padding: 2,
                      borderWidth: 2,
                      borderColor: checked ? v["--color-primary"] : "transparent",
                    })}
                  >
                    <View
                      style={{ borderWidth: 1, borderRadius: 14, borderColor: v["--color-border"] }}
                    >
                      <ThemeSwatch appearance={appearance} themeId={item.id} label={item.label} />
                    </View>
                    {checked ? (
                      <View
                        style={{
                          position: "absolute",
                          top: 10,
                          left: 11,
                          width: 21,
                          height: 21,
                          borderRadius: 11,
                          justifyContent: "center",
                          alignItems: "center",
                          backgroundColor: v["--color-primary"],
                        }}
                      >
                        <SymbolView
                          name="checkmark"
                          size={15}
                          tintColor={v["--color-primary-foreground"]}
                        />
                      </View>
                    ) : null}
                  </Pressable>
                </View>
              );
            }}
          />
          <View
            style={{
              paddingHorizontal: 16,
              borderTopWidth: 1,
              borderColor: v["--color-separator"],
              paddingTop: short ? 6 : 12,
              paddingBottom: Math.max(10, insets.bottom + 5),
              gap: 10,
            }}
          >
            {!short && selected ? (
              <ThemeCodeSample
                themeId={selected.id}
                appearance={appearance}
                label={selected.label}
              />
            ) : null}
            <View style={{ flexDirection: buttonRow ? "row" : "column", gap: 10 }}>
              <Pressable
                accessibilityRole="button"
                accessibilityHint={gt`Sets both light and dark appearances`}
                disabled={disabled}
                onPress={() => apply(true)}
                style={({ pressed }) => ({
                  flex: buttonRow ? 1 : undefined,
                  minHeight: 48,
                  paddingHorizontal: 6,
                  justifyContent: "center",
                  alignItems: "center",
                  borderWidth: 1,
                  borderColor: v["--color-border"],
                  backgroundColor: v["--color-grouped-card"],
                  borderRadius: 15,
                  opacity: pressed || disabled ? 0.65 : 1,
                })}
              >
                <Text
                  className="font-t3-medium"
                  style={{ color: v["--color-foreground"], fontSize: 15, textAlign: "center" }}
                >{gt`Use for both`}</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityHint={
                  appearance === "light"
                    ? gt`Sets the light appearance only`
                    : gt`Sets the dark appearance only`
                }
                disabled={disabled}
                onPress={() => apply(false)}
                style={({ pressed }) => ({
                  flex: buttonRow ? 1 : undefined,
                  minHeight: 48,
                  paddingHorizontal: 6,
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: v["--color-primary"],
                  borderRadius: 15,
                  opacity: pressed || disabled ? 0.65 : 1,
                })}
              >
                <Text
                  className="font-t3-bold"
                  style={{
                    color: v["--color-primary-foreground"],
                    fontSize: 15,
                    textAlign: "center",
                  }}
                >{gt`Apply`}</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
