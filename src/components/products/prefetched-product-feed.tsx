import { dehydrate, HydrationBoundary } from "@tanstack/react-query";

import { ProductFeed } from "@/components/products/product-feed";
import type { ProductFilters } from "@/lib/queries/products";
import { productsFeedQueryOptions } from "@/lib/queries/products";
import { createQueryClient } from "@/lib/queries/query-client";

export async function PrefetchedProductFeed({
  filters,
}: {
  filters?: ProductFilters;
}) {
  const queryClient = createQueryClient();
  await queryClient.prefetchInfiniteQuery({
    ...productsFeedQueryOptions(filters),
    retry: false,
  });

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <ProductFeed filters={filters} />
    </HydrationBoundary>
  );
}
