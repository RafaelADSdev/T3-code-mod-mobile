import { useGT } from "gt-react-native";
import { Pressable, View, type ViewStyle } from "react-native";
import { SymbolView, type AppSymbolName } from "../../../components/ui/AppSymbol";
import { AppText } from "../../../components/ui/AppText";
import type { AndroidWorkspaceNavigationTab } from "./android-workspace-tabs";

export function CompactNewThreadButton(props: {
  readonly width: number;
  readonly height: number;
  readonly style?: ViewStyle;
  readonly showLabel?: boolean;
  readonly onPress: () => void;
}) {
  const gt = useGT();
  const title = gt`New thread`;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      onPress={props.onPress}
      style={[{ width: props.width, height: props.height }, props.style]}
      className="flex-row items-center justify-center active:opacity-60"
    >
      {props.showLabel ? (
        <View className="flex-1 flex-row items-center gap-2 pl-2">
          <SymbolView name="square.and.pencil" size={22} tintColorClassName="accent-primary-text" />
          <AppText
            className="shrink font-t3-semibold text-primary-text"
            textRole="body"
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.8}
          >
            {title}
          </AppText>
        </View>
      ) : (
        <View className="size-11 items-center justify-center rounded-full bg-primary">
          <SymbolView
            name="square.and.pencil"
            size={22}
            tintColorClassName="accent-primary-foreground"
          />
        </View>
      )}
    </Pressable>
  );
}

export function CompactWorkspaceTabs(props: {
  readonly items: ReadonlyArray<{
    readonly id: AndroidWorkspaceNavigationTab;
    readonly label: string;
    readonly icon: AppSymbolName;
  }>;
  readonly height: number;
  readonly width: number;
  readonly selected: AndroidWorkspaceNavigationTab;
  readonly onSelect: (id: AndroidWorkspaceNavigationTab) => void;
}) {
  return (
    <View
      accessibilityRole="tablist"
      style={{ width: props.width, height: props.height }}
      className="flex-row"
    >
      {props.items.map(({ id, label, icon }) => {
        const active = id === props.selected;
        return (
          <Pressable
            key={id}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            accessibilityLabel={label}
            onPress={() => props.onSelect(id)}
            className="flex-1 items-center justify-center self-stretch active:opacity-60"
          >
            {active ? (
              <View className="absolute top-0 h-[3px] w-7 rounded-b-full bg-primary" />
            ) : null}
            <SymbolView
              name={icon}
              size={23}
              tintColorClassName={active ? "accent-primary-text" : "accent-foreground-muted"}
            />
          </Pressable>
        );
      })}
    </View>
  );
}
