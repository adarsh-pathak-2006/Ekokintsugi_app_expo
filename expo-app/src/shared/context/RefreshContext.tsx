import type { ReactNode } from "react";
import { createContext, useCallback, useContext, useMemo, useState } from "react";

type RefreshContextValue = {
  refreshSignal: number;
  triggerRefresh: () => Promise<void>;
};

const RefreshContext = createContext<RefreshContextValue | undefined>(undefined);

export function RefreshProvider({ children }: { children: ReactNode }) {
  const [refreshSignal, setRefreshSignal] = useState(0);

  const triggerRefresh = useCallback(async () => {
    setRefreshSignal((current) => current + 1);
  }, []);

  const value = useMemo<RefreshContextValue>(
    () => ({
      refreshSignal,
      triggerRefresh,
    }),
    [refreshSignal, triggerRefresh]
  );

  return <RefreshContext.Provider value={value}>{children}</RefreshContext.Provider>;
}

export function useRefreshContext() {
  const context = useContext(RefreshContext);
  if (!context) {
    throw new Error("useRefreshContext must be used within a RefreshProvider");
  }
  return context;
}

export function useOptionalRefreshContext() {
  return useContext(RefreshContext);
}
