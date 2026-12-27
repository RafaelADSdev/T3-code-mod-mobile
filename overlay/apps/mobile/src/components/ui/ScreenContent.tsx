import type { ReactNode } from "react";
import { Platform, View, type LayoutChangeEvent } from "react-native";

import { useAdaptiveWorkspaceLayout } from "../../features/layout/adaptive-workspace-context";
import { KeyboardPaddedBody } from "./KeyboardPaddedBody";

const SURFACE_CLASS_NAMES = {
  sheet: "bg-sheet-solid",
  screen: "bg-screen",
  canvas: "bg-thread-canvas",
  drawer: "bg-drawer",
} as const;

/**
 * The body below a screen's AppBar. Full-width Android sheets meet the header with soft corners.
 */
export function ScreenContent({
  children,
  surface = "sheet",
  insetHorizontal,
  fitToContents = false,
  avoidsKeyboard = false,
  onLayout,
}: {
  readonly children: ReactNode;
  readonly surface?: keyof typeof SURFACE_CLASS_NAMES;
  /** Keeps the card off the window edge. Defaults to on wherever the workspace is split. */
  readonly insetHorizontal?: boolean;
  readonly fitToContents?: boolean;
  readonly avoidsKeyboard?: boolean;
  readonly onLayout?: (event: LayoutChangeEvent) => void;
}) {
  const { layout } = useAdaptiveWorkspaceLayout();
  if (Platform.OS !== "android") {
    return onLayout ? (
      <View className="flex-1" onLayout={onLayout}>
        {children}
      </View>
    ) : (
      children
    );
  }

  const inset = insetHorizontal ?? layout.usesSplitView;
  return (
    <View className={fitToContents ? "shrink bg-header" : "flex-1 bg-header"}>
      <View
        className={`overflow-hidden ${SURFACE_CLASS_NAMES[surface]}`}
        collapsable={false}
        onLayout={onLayout}
        style={{
          flexShrink: 1,
          flexGrow: fitToContents ? 0 : 1,
          flexBasis: fitToContents ? "auto" : 0,
          marginHorizontal: inset ? 4 : 0,
          borderTopLeftRadius: inset ? 12 : 24,
          borderTopRightRadius: inset ? 12 : 24,
        }}
      >
        {avoidsKeyboard && !fitToContents ? (
          <KeyboardPaddedBody>{children}</KeyboardPaddedBody>
        ) : (
          children
        )}
      </View>
    </View>
  );
}
