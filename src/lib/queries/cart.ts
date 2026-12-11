import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { useIsAuthenticated } from "@/hooks/use-session-status";
import { unwrap } from "@/lib/api/api-error";
import { api } from "@/lib/api/client";
import type { components } from "@/lib/api/schema";

export type Cart = components["schemas"]["Cart"];
export type CartItem = components["schemas"]["CartItem"];
export type SellerCart = components["schemas"]["SellerCart"];

export const cartQueryKey = ["cart"] as const;

export function useCart() {
  const isAuthenticated = useIsAuthenticated();

  return useQuery({
    queryKey: cartQueryKey,
    queryFn: () => unwrap(api.GET("/api/cart/")),
    enabled: isAuthenticated,
  });
}

function useRefreshCart() {
  const queryClient = useQueryClient();

  return () => queryClient.invalidateQueries({ queryKey: cartQueryKey });
}

export function useAddToCart() {
  const refreshCart = useRefreshCart();

  return useMutation({
    mutationFn: (listingId: number) =>
      unwrap(
        api.POST("/api/cart/items/", {
          body: { listing: listingId, quantity: 1 },
        }),
      ),
    onSuccess: refreshCart,
  });
}

function withItemQuantity(cart: Cart, itemId: number, quantity: number): Cart {
  return {
    ...cart,
    sellers: cart.sellers.map((group) => ({
      ...group,
      items: group.items.map((item) =>
        item.id === itemId ? { ...item, quantity } : item,
      ),
    })),
  };
}

export function useUpdateCartQuantity() {
  const queryClient = useQueryClient();
  const refreshCart = useRefreshCart();

  return useMutation({
    mutationFn: ({ itemId, quantity }: { itemId: number; quantity: number }) =>
      unwrap(
        api.PATCH("/api/cart/items/{id}/", {
          params: { path: { id: itemId } },
          body: { quantity },
        }),
      ),
    onMutate: async ({ itemId, quantity }) => {
      await queryClient.cancelQueries({ queryKey: cartQueryKey });
      const previousCart = queryClient.getQueryData<Cart>(cartQueryKey);

      if (previousCart) {
        queryClient.setQueryData(
          cartQueryKey,
          withItemQuantity(previousCart, itemId, quantity),
        );
      }

      return { previousCart };
    },
    onError: (_error, _variables, context) => {
      if (context?.previousCart) {
        queryClient.setQueryData(cartQueryKey, context.previousCart);
      }
    },
    onSettled: refreshCart,
  });
}

export function useRemoveCartItem() {
  const refreshCart = useRefreshCart();

  return useMutation({
    mutationFn: (itemId: number) =>
      unwrap(
        api.DELETE("/api/cart/items/{id}/", {
          params: { path: { id: itemId } },
        }),
      ),
    onSuccess: refreshCart,
  });
}
