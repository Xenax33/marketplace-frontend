import {
  useInfiniteQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import { unwrap } from "@/lib/api/api-error";
import { api } from "@/lib/api/client";
import { publicApi } from "@/lib/api/public-client";
import type { components } from "@/lib/api/schema";
import { nextPageNumber } from "@/lib/queries/listings";

export type Review = components["schemas"]["Review"];
export type NewReview = components["schemas"]["ReviewRequest"];

export function useSellerReviews(username: string) {
  return useInfiniteQuery({
    queryKey: ["reviews", username],
    queryFn: ({ pageParam }) =>
      unwrap(
        publicApi.GET("/api/users/{username}/reviews/", {
          params: { path: { username }, query: { page: pageParam } },
        }),
      ),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => nextPageNumber(lastPage.next),
  });
}

export function useLeaveReview(orderId: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (review: NewReview) =>
      unwrap(
        api.POST("/api/orders/{order_pk}/review/", {
          params: { path: { order_pk: orderId } },
          body: review,
        }),
      ),
    onSuccess: () =>
      Promise.all(
        [["orders"], ["reviews"], ["profile", "public"]].map((queryKey) =>
          queryClient.invalidateQueries({ queryKey }),
        ),
      ),
  });
}
