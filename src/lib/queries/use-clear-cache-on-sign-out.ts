import { useEffect } from "react";

import type { QueryClient } from "@tanstack/react-query";

import { sessionStore } from "@/lib/session/session-store";

export function useClearCacheOnSignOut(queryClient: QueryClient) {
  useEffect(() => {
    let previousStatus = sessionStore.getStatus();

    return sessionStore.subscribe(() => {
      const status = sessionStore.getStatus();

      if (previousStatus === "authenticated" && status !== "authenticated") {
        queryClient.clear();
      }

      previousStatus = status;
    });
  }, [queryClient]);
}
