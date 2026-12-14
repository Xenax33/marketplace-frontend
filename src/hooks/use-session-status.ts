import { useSyncExternalStore } from "react";

import { sessionStore } from "@/lib/session/session-store";

export function useSessionStatus() {
  return useSyncExternalStore(
    sessionStore.subscribe,
    sessionStore.getStatus,
    () => "unknown" as const,
  );
}

export function useIsAuthenticated() {
  return useSessionStatus() === "authenticated";
}
