import type { InfiniteData, QueryKey } from "@tanstack/react-query";
import {
  useInfiniteQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import { useIsAuthenticated } from "@/hooks/use-session-status";
import { unwrap } from "@/lib/api/api-error";
import { api } from "@/lib/api/client";
import type { components } from "@/lib/api/schema";
import type { ProductDetail, ProductSummary } from "@/lib/queries/products";
import { nextPageNumber } from "@/lib/queries/products";

export type WishlistItem = components["schemas"]["WishlistItem"];

type ProductPage = { results: ProductSummary[] };
type CachedProducts = InfiniteData<ProductPage> | ProductDetail;

export const wishlistQueryKey = ["wishlist"] as const;

const memberProductQueries = {
  queryKey: ["products"],
  predicate: ({ queryKey }: { queryKey: QueryKey }) => queryKey[2] === "member",
};

function withWishlisted(
  data: CachedProducts | undefined,
  productId: number,
  isWishlisted: boolean,
): CachedProducts | undefined {
  if (!data) {
    return data;
  }

  if ("pages" in data) {
    return {
      ...data,
      pages: data.pages.map((page) => ({
        ...page,
        results: page.results.map((product) =>
          product.id === productId
            ? { ...product, is_wishlisted: isWishlisted }
            : product,
        ),
      })),
    };
  }

  return data.id === productId
    ? { ...data, is_wishlisted: isWishlisted }
    : data;
}

export function useWishlist() {
  const isAuthenticated = useIsAuthenticated();

  return useInfiniteQuery({
    queryKey: wishlistQueryKey,
    queryFn: ({ pageParam }) =>
      unwrap(
        api.GET("/api/wishlist/", { params: { query: { page: pageParam } } }),
      ),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => nextPageNumber(lastPage.next),
    enabled: isAuthenticated,
  });
}

function saveToWishlist(productId: number) {
  return unwrap(api.POST("/api/wishlist/", { body: { product: productId } }));
}

function removeFromWishlist(productId: number) {
  return unwrap(
    api.DELETE("/api/wishlist/{product_pk}/", {
      params: { path: { product_pk: productId } },
    }),
  );
}

export function useToggleWishlist() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      productId,
      isWishlisted,
    }: {
      productId: number;
      isWishlisted: boolean;
    }) => {
      if (isWishlisted) {
        await saveToWishlist(productId);
      } else {
        await removeFromWishlist(productId);
      }
    },
    onMutate: async ({ productId, isWishlisted }) => {
      await queryClient.cancelQueries(memberProductQueries);
      const previous =
        queryClient.getQueriesData<CachedProducts>(memberProductQueries);

      queryClient.setQueriesData<CachedProducts>(memberProductQueries, (data) =>
        withWishlisted(data, productId, isWishlisted),
      );

      return { previous };
    },
    onError: (_error, _variables, context) => {
      context?.previous.forEach(([queryKey, data]) => {
        queryClient.setQueryData(queryKey, data);
      });
    },
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: wishlistQueryKey }),
  });
}
