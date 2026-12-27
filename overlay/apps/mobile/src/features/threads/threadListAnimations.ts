import { Easing, LinearTransition, ReduceMotion } from "react-native-reanimated";

// Stable thread keys let LegendList move the same row between sections. It skips
// layout transitions for recycled cells and while the user is scrolling.
export const THREAD_LIST_ROW_LAYOUT = LinearTransition.duration(240)
  .easing(Easing.out(Easing.cubic))
  .reduceMotion(ReduceMotion.System);
