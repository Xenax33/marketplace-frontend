"use client";

import type { ReactNode } from "react";
import { useState } from "react";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import { ApiError } from "@/lib/api/api-error";
import { useClearCacheOnSignOut } from "@/lib/queries/use-clear-cache-on-sign-out";

const maxRetries = 2;

function shouldRetry(failureCount: number, error: Error) {
  const isClientError =
    error instanceof ApiError && error.status >= 400 && error.status < 500;

  return !isClientError && failureCount < maxRetries;
}

export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        retry: shouldRetry,
      },
    },
  });
}

export function QueryProvider({ children }: { children: ReactNode }) {
  const [queryClient] = useState(createQueryClient);
  useClearCacheOnSignOut(queryClient);

  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}
