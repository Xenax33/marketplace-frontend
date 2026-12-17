import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { useIsAuthenticated } from "@/hooks/use-session-status";
import { unwrap } from "@/lib/api/api-error";
import { api } from "@/lib/api/client";
import type { components } from "@/lib/api/schema";
import type { OrderRole, OrderStatus } from "@/lib/order-status";
import { nextPageNumber } from "@/lib/queries/products";

export type OrderSummary = components["schemas"]["OrderList"];
export type OrderDetail = components["schemas"]["BuyerOrder"];

const ordersQueryKey = { buyer: ["orders"], seller: ["sales"] } as const;

function fetchOrderPage(role: OrderRole, page: number) {
  return role === "buyer"
    ? unwrap(api.GET("/api/orders/", { params: { query: { page } } }))
    : unwrap(api.GET("/api/orders/sales/", { params: { query: { page } } }));
}

function fetchOrder(role: OrderRole, id: number): Promise<OrderDetail> {
  const params = { params: { path: { id } } };

  return role === "buyer"
    ? unwrap(api.GET("/api/orders/{id}/", params))
    : unwrap(api.GET("/api/orders/sales/{id}/", params));
}

function patchOrderStatus(
  role: OrderRole,
  id: number,
  status: OrderStatus,
): Promise<OrderDetail> {
  const request = { params: { path: { id } }, body: { status } };

  return role === "buyer"
    ? unwrap(api.PATCH("/api/orders/{id}/", request))
    : unwrap(api.PATCH("/api/orders/sales/{id}/", request));
}

export function useOrders(role: OrderRole) {
  const isAuthenticated = useIsAuthenticated();

  return useInfiniteQuery({
    queryKey: [...ordersQueryKey[role], "list"],
    queryFn: ({ pageParam }) => fetchOrderPage(role, pageParam),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => nextPageNumber(lastPage.next),
    enabled: isAuthenticated,
  });
}

function orderQueryKey(role: OrderRole, id: number) {
  return [...ordersQueryKey[role], "detail", id] as const;
}

export function useOrder(role: OrderRole, id: number) {
  const isAuthenticated = useIsAuthenticated();

  return useQuery({
    queryKey: orderQueryKey(role, id),
    queryFn: () => fetchOrder(role, id),
    enabled: isAuthenticated,
  });
}

export function useChangeOrderStatus(role: OrderRole, id: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (status: OrderStatus) => patchOrderStatus(role, id, status),
    onSuccess: (order) => {
      queryClient.setQueryData(orderQueryKey(role, id), order);
    },
    onSettled: () =>
      Promise.all(
        [
          ordersQueryKey[role],
          ["products"],
          ["my-products"],
          ["notifications"],
        ].map((queryKey) => queryClient.invalidateQueries({ queryKey })),
      ),
  });
}
