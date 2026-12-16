import { Suspense } from "react";

import { HomeHero } from "@/components/home/home-hero";
import { PrefetchedProductFeed } from "@/components/products/prefetched-product-feed";
import { ProductFeedSkeleton } from "@/components/products/product-feed";

export default function HomePage() {
  return (
    <section className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6">
      <HomeHero />
      <h2 className="text-2xl font-bold tracking-tight">Fresh products</h2>
      <Suspense fallback={<ProductFeedSkeleton />}>
        <PrefetchedProductFeed />
      </Suspense>
    </section>
  );
}
