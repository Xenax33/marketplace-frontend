import { useMutation, useQueryClient } from "@tanstack/react-query";

import { unwrap } from "@/lib/api/api-error";
import { api } from "@/lib/api/client";
import type { components } from "@/lib/api/schema";

export type CheckoutRequest = components["schemas"]["CheckoutRequest"];
export type PlacedOrder = components["schemas"]["OrderDetail"];

export function usePlaceOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (checkout: CheckoutRequest) =>
      unwrap(api.POST("/api/orders/checkout/", { body: checkout })),
    onSettled: () =>
      Promise.all(
        ["cart", "orders", "products", "my-products"].map((key) =>
          queryClient.invalidateQueries({ queryKey: [key] }),
        ),
      ),
  });
}
