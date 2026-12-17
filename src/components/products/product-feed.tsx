"use client";

import { useEffect, useRef } from "react";

import { PackageSearch } from "lucide-react";

import { ProductCard } from "@/components/products/product-card";
import { Button } from "@/components/ui/button";
import { FormAlert } from "@/components/ui/form-alert";
import { Skeleton } from "@/components/ui/skeleton";
import type { ProductFilters } from "@/lib/queries/products";
import { useProductsFeed } from "@/lib/queries/use-products";

const gridClassName = "grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4";

export function ProductFeedSkeleton() {
  return (
    <div className={gridClassName}>
      {Array.from({ length: 8 }, (_, index) => (
        <Skeleton key={index} className="aspect-[3/4] rounded-card" />
      ))}
    </div>
  );
}

type ProductFeedProps = {
  filters?: ProductFilters;
  emptyMessage?: string;
  showResultCount?: boolean;
};

export function ProductFeed({
  filters,
  emptyMessage = "Nothing listed yet. Check back soon.",
  showResultCount = false,
}: ProductFeedProps) {
  const {
    data,
    isError,
    refetch,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
    isPlaceholderData,
    showsWishlistState,
  } = useProductsFeed(filters);
  const sentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sentinel = sentinelRef.current;

    if (!sentinel || !hasNextPage || isFetchNextPageError) {
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting && !isFetchingNextPage) {
          void fetchNextPage();
        }
      },
      { rootMargin: "600px" },
    );
    observer.observe(sentinel);

    return () => {
      observer.disconnect();
    };
  }, [hasNextPage, isFetchingNextPage, isFetchNextPageError, fetchNextPage]);

  if (isError && !data) {
    return (
      <div className="flex flex-col items-start gap-3">
        <FormAlert message="Products didn't load." />
        <Button variant="glass" onClick={() => void refetch()}>
          Try again
        </Button>
      </div>
    );
  }

  if (!data) {
    return <ProductFeedSkeleton />;
  }

  const products = data.pages.flatMap((page) => page.results);
  const resultCount = data.pages[0]?.count ?? 0;

  if (products.length === 0) {
    return (
      <div className="flex flex-col items-start gap-3 rounded-card bg-card p-6">
        <PackageSearch className="size-8 text-sprout" aria-hidden="true" />
        <p className="text-muted-foreground">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div
      aria-busy={isPlaceholderData}
      className="flex flex-col gap-6 transition-opacity data-[stale=true]:opacity-60"
      data-stale={isPlaceholderData}
    >
      {showResultCount && (
        <p role="status" className="text-sm text-muted-foreground">
          {resultCount === 1 ? "1 result" : `${resultCount} results`}
        </p>
      )}
      <ul className={gridClassName}>
        {products.map((product) => (
          <li key={product.id}>
            <ProductCard
              product={product}
              showsWishlistState={showsWishlistState}
            />
          </li>
        ))}
      </ul>
      <div ref={sentinelRef} />
      {isFetchNextPageError && (
        <FormAlert message="More products didn't load." />
      )}
      {hasNextPage && (
        <Button
          variant="glass"
          className="self-center"
          disabled={isFetchingNextPage}
          onClick={() => void fetchNextPage()}
        >
          {isFetchingNextPage ? "Loading more…" : "Show more products"}
        </Button>
      )}
    </div>
  );
}
