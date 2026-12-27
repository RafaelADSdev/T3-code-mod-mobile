import { useGT } from "gt-react-native";
import type { ColorValue } from "react-native";
import Svg, { Path } from "react-native-svg";
import { withUniwind } from "uniwind";

const ThemedPath = withUniwind(Path);

export function T3Wordmark(props: {
  readonly height: number;
  readonly color?: ColorValue;
  readonly colorClassName?: string;
}) {
  const gt = useGT();
  const aspectRatio = 1.3;
  return (
    <Svg
      accessibilityLabel={gt`Rafa Code`}
      height={props.height}
      width={props.height * aspectRatio}
      viewBox="0 0 104 80"
    >
      <ThemedPath
        d="M0 12 L12 0 52 40 12 80 0 68 28 40Z M55 62H104V79H55Z"
        color={props.color}
        colorClassName={props.colorClassName}
        fill="currentColor"
      />
    </Svg>
  );
}
