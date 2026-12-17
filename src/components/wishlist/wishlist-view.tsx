"use client";

import Link from "next/link";

import { Heart } from "lucide-react";

import { PageHeader } from "@/components/layout/page-header";
import { Button, buttonVariants } from "@/components/ui/button";
import { FormAlert } from "@/components/ui/form-alert";
import { Skeleton } from "@/components/ui/skeleton";
import { WishlistItemRow } from "@/components/wishlist/wishlist-item-row";
import { useWishlist } from "@/lib/queries/wishlist";

export function WishlistView() {
  const {
    data,
    isError,
    refetch,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
  } = useWishlist();
  const items = data?.pages.flatMap((page) => page.results);

  return (
    <section className="mx-auto flex w-full max-w-2xl flex-col gap-5 px-4 py-8">
      <PageHeader title="Wishlist" />
      {isError && !items && (
        <div className="flex flex-col items-start gap-3">
          <FormAlert message="Your wishlist didn't load." />
          <Button variant="glass" onClick={() => void refetch()}>
            Try again
          </Button>
        </div>
      )}
      {!items && !isError && (
        <div className="flex flex-col gap-3">
          <Skeleton className="h-26 rounded-card" />
          <Skeleton className="h-26 rounded-card" />
        </div>
      )}
      {items?.length === 0 && (
        <div className="flex flex-col items-start gap-3 rounded-card bg-card p-6">
          <Heart className="size-8 text-sprout" aria-hidden="true" />
          <h2 className="text-xl font-bold">Nothing saved yet</h2>
          <p className="text-muted-foreground">
            Tap the heart on a product to save it here. We&apos;ll tell you when
            it&apos;s back in stock or its price drops.
          </p>
          <Link href="/" className={buttonVariants()}>
            Browse products
          </Link>
        </div>
      )}
      {items && items.length > 0 && (
        <ul className="flex flex-col gap-3">
          {items.map((item) => (
            <li key={item.product.id}>
              <WishlistItemRow item={item} />
            </li>
          ))}
        </ul>
      )}
      {isFetchNextPageError && (
        <FormAlert message="More saved products didn't load." />
      )}
      {hasNextPage && (
        <Button
          variant="glass"
          className="self-center"
          disabled={isFetchingNextPage}
          onClick={() => void fetchNextPage()}
        >
          {isFetchingNextPage ? "Loading more…" : "Show more"}
        </Button>
      )}
    </section>
  );
}
