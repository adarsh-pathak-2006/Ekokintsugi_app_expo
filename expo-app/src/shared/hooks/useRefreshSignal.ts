import { useLocalSearchParams } from "expo-router";
import { useOptionalRefreshContext } from "@shared/context/RefreshContext";

export function useRefreshSignal() {
  const { _refresh } = useLocalSearchParams<{ _refresh?: string }>();
  const refreshContext = useOptionalRefreshContext();
  const refreshSignal = refreshContext?.refreshSignal ?? 0;
  return `${_refresh ?? ""}:${refreshSignal}`;
}
