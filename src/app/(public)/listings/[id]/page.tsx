import { notFound } from "next/navigation";
import { Suspense } from "react";

import { dehydrate, HydrationBoundary } from "@tanstack/react-query";

import {
  ListingDetailSkeleton,
  ListingDetailView,
} from "@/components/listings/listing-detail-view";
import { ApiError } from "@/lib/api/api-error";
import { listingQueryOptions } from "@/lib/queries/listings";
import { createQueryClient } from "@/lib/queries/query-client";

async function PrefetchedListingDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const listingId = Number((await params).id);

  if (!Number.isInteger(listingId) || listingId < 1) {
    notFound();
  }

  const queryClient = createQueryClient();

  try {
    await queryClient.fetchQuery({
      ...listingQueryOptions(listingId),
      retry: false,
    });
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      notFound();
    }
  }

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <ListingDetailView listingId={listingId} />
    </HydrationBoundary>
  );
}

export default function ListingPage({ params }: PageProps<"/listings/[id]">) {
  return (
    <section className="mx-auto flex w-full max-w-6xl flex-col px-4 py-6">
      <Suspense fallback={<ListingDetailSkeleton />}>
        <PrefetchedListingDetail params={params} />
      </Suspense>
    </section>
  );
}
