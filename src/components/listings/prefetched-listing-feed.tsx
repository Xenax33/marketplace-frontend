import { dehydrate, HydrationBoundary } from "@tanstack/react-query";

import { ListingFeed } from "@/components/listings/listing-feed";
import type { ListingFilters } from "@/lib/queries/listings";
import { listingsFeedQueryOptions } from "@/lib/queries/listings";
import { createQueryClient } from "@/lib/queries/query-client";

export async function PrefetchedListingFeed({
  filters,
}: {
  filters?: ListingFilters;
}) {
  const queryClient = createQueryClient();
  await queryClient.prefetchInfiniteQuery({
    ...listingsFeedQueryOptions(filters),
    retry: false,
  });

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <ListingFeed filters={filters} />
    </HydrationBoundary>
  );
}
