import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { useIsAuthenticated } from "@/hooks/use-session-status";
import { ApiError, unwrap } from "@/lib/api/api-error";
import { api } from "@/lib/api/client";
import type { components } from "@/lib/api/schema";

export type Address = components["schemas"]["Address"];
export type NewAddress = components["schemas"]["AddressRequest"];
export type AddressChanges = components["schemas"]["PatchedAddressRequest"];

export const addressQueryKey = ["address"] as const;

async function fetchMyAddress(): Promise<Address | null> {
  try {
    return await unwrap(api.GET("/api/users/me/address/"));
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      return null;
    }

    throw error;
  }
}

export function useMyAddress() {
  const isAuthenticated = useIsAuthenticated();

  return useQuery({
    queryKey: addressQueryKey,
    queryFn: fetchMyAddress,
    enabled: isAuthenticated,
  });
}

function useStoreAddress() {
  const queryClient = useQueryClient();

  return (address: Address | null) => {
    queryClient.setQueryData(addressQueryKey, address);
  };
}

export function useCreateAddress() {
  const storeAddress = useStoreAddress();

  return useMutation({
    mutationFn: (address: NewAddress) =>
      unwrap(api.POST("/api/users/me/address/", { body: address })),
    onSuccess: storeAddress,
  });
}

export function useUpdateAddress() {
  const storeAddress = useStoreAddress();

  return useMutation({
    mutationFn: (changes: AddressChanges) =>
      unwrap(api.PATCH("/api/users/me/address/", { body: changes })),
    onSuccess: storeAddress,
  });
}

export function useDeleteAddress() {
  const storeAddress = useStoreAddress();

  return useMutation({
    mutationFn: () => unwrap(api.DELETE("/api/users/me/address/")),
    onSuccess: () => storeAddress(null),
  });
}
