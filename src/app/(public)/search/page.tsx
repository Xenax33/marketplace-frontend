import type { Metadata } from "next";
import { Suspense } from "react";

import { ListingFeedSkeleton } from "@/components/listings/listing-feed";
import { SearchView } from "@/components/search/search-view";

export const metadata: Metadata = { title: "Search" };

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <section className="mx-auto w-full max-w-6xl px-4 py-6">
          <ListingFeedSkeleton />
        </section>
      }
    >
      <SearchView />
    </Suspense>
  );
}
