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

export type ListingSummary = components["schemas"]["ListingList"];
export type ListingDetail = components["schemas"]["ListingDetail"];
export type Category = components["schemas"]["Category"];
export type ListingFilters = Omit<
  NonNullable<operations["listings_list"]["parameters"]["query"]>,
  "page"
>;

export function nextPageNumber(nextUrl: string | null | undefined) {
  const page = nextUrl ? new URL(nextUrl).searchParams.get("page") : null;

  return page ? Number(page) : undefined;
}

export function listingsFeedQueryOptions(filters: ListingFilters = {}) {
  return infiniteQueryOptions({
    queryKey: ["listings", "feed", filters],
    queryFn: ({ pageParam }) =>
      unwrap(
        publicApi.GET("/api/listings/", {
          params: { query: { ...filters, page: pageParam } },
        }),
      ),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => nextPageNumber(lastPage.next),
  });
}

export function listingQueryOptions(id: number) {
  return queryOptions({
    queryKey: ["listings", "detail", id],
    queryFn: () =>
      unwrap(
        publicApi.GET("/api/listings/{id}/", { params: { path: { id } } }),
      ),
  });
}

export const categoriesQueryOptions = queryOptions({
  queryKey: ["categories"],
  queryFn: () => unwrap(publicApi.GET("/api/categories/")),
  staleTime: Infinity,
});

export function useListingsFeed(filters: ListingFilters = {}) {
  return useInfiniteQuery({
    ...listingsFeedQueryOptions(filters),
    placeholderData: keepPreviousData,
  });
}

export function useListing(id: number) {
  return useQuery(listingQueryOptions(id));
}

export function useCategoryName(slug: string) {
  const { data: categories } = useQuery(categoriesQueryOptions);

  return categories?.find((category) => category.slug === slug)?.name;
}
