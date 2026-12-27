import { useFocusEffect } from "@react-navigation/native";
import { useGT } from "gt-react-native";
import { useCallback, useState } from "react";
import { Keyboard, Modal, Pressable, useWindowDimensions, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { PaneContext } from "../../../components/ui/Pane";
import { ScreenHeaderButton } from "../../../components/ui/ScreenHeaderButton.android";
import { WorkspaceAppBarScope } from "../../../components/ui/WorkspaceAppBar.android";
import { useWorkspaceConnectionState } from "../../../state/workspace";
import { useAdaptiveWorkspaceLayout } from "../adaptive-workspace-context";
import { CompactNewThreadButton } from "./CompactWorkspaceBar";
import { WorkspaceThreadSidebar } from "./WorkspaceThreadSidebar";

/** Keep the chat and its composer mounted while browsing the existing workspace list. */
export function ThreadDrawerButton() {
  const gt = useGT();
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  useFocusEffect(useCallback(() => close, [close]));
  return (
    <>
      <ScreenHeaderButton
        accessibilityLabel={gt`Show sidebar`}
        icon="line.3.horizontal"
        onPress={() => {
          Keyboard.dismiss();
          setOpen(true);
        }}
      />
      {open ? <ThreadDrawer close={close} /> : null}
    </>
  );
}

function ThreadDrawer({ close }: { readonly close: () => void }) {
  const gt = useGT();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const panelWidth = Math.min(400, Math.round(width * 0.86));
  const { openWorkspaceTab, startNewTask } = useAdaptiveWorkspaceLayout();
  const { hasConnections } = useWorkspaceConnectionState();
  return (
    <Modal
      transparent
      statusBarTranslucent
      navigationBarTranslucent
      animationType="fade"
      onRequestClose={close}
    >
      <GestureHandlerRootView style={{ flex: 1 }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={gt`Hide sidebar`}
          className="absolute inset-0 bg-black/20"
          onPress={close}
        />
        <View
          accessibilityViewIsModal
          className="flex-1 overflow-hidden rounded-e-2xl bg-drawer"
          style={{ width: panelWidth }}
        >
          <PaneContext value="sidebar">
            <WorkspaceAppBarScope>
              <WorkspaceThreadSidebar drawer={{ width: panelWidth, close }} />
            </WorkspaceAppBarScope>
          </PaneContext>
          <View
            pointerEvents="box-none"
            className="flex-row items-center justify-between border-t border-border-subtle bg-drawer"
            style={{
              paddingLeft: Math.max(12, insets.left),
              paddingRight: 12,
              paddingBottom: insets.bottom,
            }}
          >
            {hasConnections ? (
              <CompactNewThreadButton
                width={Math.min(168, panelWidth - 100)}
                height={58}
                showLabel
                onPress={() => {
                  close();
                  startNewTask();
                }}
              />
            ) : (
              <View />
            )}
            <ScreenHeaderButton
              accessibilityLabel={gt`Open settings`}
              icon="gearshape"
              onPress={() => {
                close();
                openWorkspaceTab("settings");
              }}
            />
          </View>
        </View>
      </GestureHandlerRootView>
    </Modal>
  );
}
