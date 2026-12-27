import { pickableProjectGroups } from "@t3tools/client-runtime/state/project-grouping";
import { isScratchProject } from "@t3tools/client-runtime/state/projects";
import type { EnvironmentProject } from "@t3tools/client-runtime/state/shell";
import { useGT } from "gt-react-native";
import { Pressable, View } from "react-native";
import { AppText } from "../../components/ui/AppText";
import { SymbolView } from "../../components/ui/AppSymbol";
import { cn } from "../../lib/cn";
import { useServerConfigs } from "../../state/entities";
import { readNewThreadProject } from "../../state/new-thread-project";
import { useRemoteConnectionStatus } from "../../state/use-remote-environment-registry";
import type { HomeProjectScope } from "../home/homeThreadList";
import { getProjectScopeSelectionTarget } from "./new-task-project-selection";

export function DraftProjectShortcuts(props: {
  readonly scopes: ReadonlyArray<HomeProjectScope>;
  readonly current: EnvironmentProject;
  readonly label: string;
  readonly disabled: boolean;
  readonly onPick: (project: EnvironmentProject) => void;
  readonly onBrowse: () => void;
}) {
  const gt = useGT();
  const configs = useServerConfigs();
  const { connectedEnvironments } = useRemoteConnectionStatus();
  const connected = new Set(
    connectedEnvironments
      .filter((environment) => environment.connectionState === "connected")
      .map((environment) => environment.environmentId),
  );
  const recent = pickableProjectGroups(props.scopes)
    .filter(
      (scope) =>
        !scope.projects.some(
          (project) =>
            project.environmentId === props.current.environmentId &&
            project.id === props.current.id,
        ),
    )
    .filter(
      (scope) =>
        !scope.projects.every((project) =>
          isScratchProject(project, configs.get(project.environmentId)?.scratchWorkspaceRoot),
        ),
    )
    .slice(0, 4);

  return (
    <View className="w-full gap-0.5">
      <ProjectShortcut
        selected
        label={props.label}
        disabled={props.disabled}
        onPress={props.onBrowse}
      />
      {recent.map((scope) => (
        <ProjectShortcut
          key={scope.key}
          label={scope.title}
          disabled={props.disabled}
          onPress={() => {
            const target = getProjectScopeSelectionTarget(
              scope,
              props.current.environmentId,
              connected,
            );
            props.onPick(readNewThreadProject(target));
          }}
        />
      ))}
      <ProjectShortcut
        browse
        label={gt`All projects`}
        disabled={props.disabled}
        onPress={props.onBrowse}
      />
    </View>
  );
}

function ProjectShortcut(props: {
  readonly label: string;
  readonly selected?: boolean;
  readonly browse?: boolean;
  readonly disabled: boolean;
  readonly onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={props.label}
      accessibilityState={{ selected: props.selected, disabled: props.disabled }}
      disabled={props.disabled}
      onPress={props.onPress}
      className={cn(
        "min-h-12 flex-row items-center gap-3.5 rounded-lg px-3.5 py-2 active:bg-row-hover",
        props.selected && "bg-subtle",
        props.disabled && "opacity-50",
      )}
    >
      <SymbolView
        name={props.browse ? "magnifyingglass" : props.selected ? "folder.fill" : "folder"}
        tintColorClassName={props.selected ? "accent-primary-text" : "accent-icon"}
        size={20}
      />
      <AppText
        className={cn("flex-1", props.selected ? "font-t3-semibold" : "text-foreground-secondary")}
        textRole="body"
        numberOfLines={1}
        ellipsizeMode="middle"
      >
        {props.label}
      </AppText>
      {props.selected ? (
        <SymbolView name="checkmark" size={17} tintColorClassName="accent-primary-text" />
      ) : null}
    </Pressable>
  );
}
