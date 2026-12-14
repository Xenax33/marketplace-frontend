import { Suspense } from "react";

import { HomeHero } from "@/components/home/home-hero";
import { ListingFeedSkeleton } from "@/components/listings/listing-feed";
import { PrefetchedListingFeed } from "@/components/listings/prefetched-listing-feed";

export default function HomePage() {
  return (
    <section className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6">
      <HomeHero />
      <h2 className="text-2xl font-bold tracking-tight">Fresh listings</h2>
      <Suspense fallback={<ListingFeedSkeleton />}>
        <PrefetchedListingFeed />
      </Suspense>
    </section>
  );
}
