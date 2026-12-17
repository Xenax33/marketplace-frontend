import {
  infiniteQueryOptions,
  keepPreviousData,
  queryOptions,
  useInfiniteQuery,
  useQuery,
} from "@tanstack/react-query";

import { unwrap } from "@/lib/api/api-error";
import { publicApi } from "@/lib/api/public-client";
import type { components, operations } from "@/lib/api/schema";

export type ProductSummary = components["schemas"]["ProductList"];
export type ProductDetail = components["schemas"]["ProductDetail"];
export type Category = components["schemas"]["Category"];
export type ProductFilters = Omit<
  NonNullable<operations["products_list"]["parameters"]["query"]>,
  "page"
>;

export function nextPageNumber(nextUrl: string | null | undefined) {
  const page = nextUrl ? new URL(nextUrl).searchParams.get("page") : null;

  return page ? Number(page) : undefined;
}

export function productsFeedQueryOptions(filters: ProductFilters = {}) {
  return infiniteQueryOptions({
    queryKey: ["products", "feed", filters],
    queryFn: ({ pageParam }) =>
      unwrap(
        publicApi.GET("/api/products/", {
          params: { query: { ...filters, page: pageParam } },
        }),
      ),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => nextPageNumber(lastPage.next),
  });
}

export function productQueryOptions(id: number) {
  return queryOptions({
    queryKey: ["products", "detail", id],
    queryFn: () =>
      unwrap(
        publicApi.GET("/api/products/{id}/", { params: { path: { id } } }),
      ),
  });
}

export const categoriesQueryOptions = queryOptions({
  queryKey: ["categories"],
  queryFn: () => unwrap(publicApi.GET("/api/products/categories/")),
  staleTime: Infinity,
});

export function useProductsFeed(filters: ProductFilters = {}) {
  return useInfiniteQuery({
    ...productsFeedQueryOptions(filters),
    placeholderData: keepPreviousData,
  });
}

export function useProduct(id: number) {
  return useQuery(productQueryOptions(id));
}

export function useCategoryName(slug: string) {
  const { data: categories } = useQuery(categoriesQueryOptions);

  return categories?.find((category) => category.slug === slug)?.name;
}
