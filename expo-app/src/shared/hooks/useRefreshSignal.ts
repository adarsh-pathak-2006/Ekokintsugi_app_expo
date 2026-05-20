import { useLocalSearchParams } from "expo-router";

export function useRefreshSignal() {
  const { _refresh } = useLocalSearchParams<{ _refresh?: string }>();
  return _refresh ?? "";
}
