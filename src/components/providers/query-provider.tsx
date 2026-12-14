"use client";

import type { ReactNode } from "react";
import { useState } from "react";

import { QueryClientProvider } from "@tanstack/react-query";

import { createQueryClient } from "@/lib/queries/query-client";
import { useClearCacheOnSignOut } from "@/lib/queries/use-clear-cache-on-sign-out";

export function QueryProvider({ children }: { children: ReactNode }) {
  const [queryClient] = useState(createQueryClient);
  useClearCacheOnSignOut(queryClient);

  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}
