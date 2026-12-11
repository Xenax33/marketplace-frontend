import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { useIsAuthenticated } from "@/hooks/use-session-status";
import { unwrap } from "@/lib/api/api-error";
import { api } from "@/lib/api/client";
import type { components } from "@/lib/api/schema";

export type Address = components["schemas"]["Address"];
export type NewAddress = components["schemas"]["AddressRequest"];
export type AddressChanges = components["schemas"]["PatchedAddressRequest"];

export const addressesQueryKey = ["addresses"] as const;

export function useMyAddresses() {
  const isAuthenticated = useIsAuthenticated();

  return useQuery({
    queryKey: addressesQueryKey,
    queryFn: () => unwrap(api.GET("/api/addresses/")),
    enabled: isAuthenticated,
  });
}

function useInvalidateAddresses() {
  const queryClient = useQueryClient();

  return () => queryClient.invalidateQueries({ queryKey: addressesQueryKey });
}

export function useCreateAddress() {
  const invalidateAddresses = useInvalidateAddresses();

  return useMutation({
    mutationFn: (address: NewAddress) =>
      unwrap(api.POST("/api/addresses/", { body: address })),
    onSuccess: invalidateAddresses,
  });
}

export function useUpdateAddress() {
  const invalidateAddresses = useInvalidateAddresses();

  return useMutation({
    mutationFn: ({ id, changes }: { id: number; changes: AddressChanges }) =>
      unwrap(
        api.PATCH("/api/addresses/{id}/", {
          params: { path: { id } },
          body: changes,
        }),
      ),
    onSuccess: invalidateAddresses,
  });
}

export function useDeleteAddress() {
  const invalidateAddresses = useInvalidateAddresses();

  return useMutation({
    mutationFn: (id: number) =>
      unwrap(api.DELETE("/api/addresses/{id}/", { params: { path: { id } } })),
    onSuccess: invalidateAddresses,
  });
}
