import { useWindowDimensions } from "react-native";

const COMPACT_BREAKPOINT = 768;

export function useResponsiveLayout() {
  const { width } = useWindowDimensions();

  return {
    width,
    isCompact: width < COMPACT_BREAKPOINT,
  };
}
