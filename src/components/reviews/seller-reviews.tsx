"use client";

import { Stars } from "@/components/reviews/stars";
import { Button } from "@/components/ui/button";
import { FormAlert } from "@/components/ui/form-alert";
import { Skeleton } from "@/components/ui/skeleton";
import { formatRelativeTime } from "@/lib/format";
import { useSellerReviews } from "@/lib/queries/reviews";

export function SellerReviews({ username }: { username: string }) {
  const {
    data,
    isError,
    refetch,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
  } = useSellerReviews(username);
  const reviews = data?.pages.flatMap((page) => page.results);

  if (!reviews && isError) {
    return (
      <div className="flex flex-col items-start gap-3">
        <FormAlert message="Reviews didn't load." />
        <Button variant="glass" onClick={() => void refetch()}>
          Try again
        </Button>
      </div>
    );
  }

  if (!reviews) {
    return <Skeleton className="h-24 rounded-card" />;
  }

  if (reviews.length === 0) {
    return (
      <p className="text-muted-foreground">
        No reviews yet. Reviews appear after buyers receive their orders.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <ul className="flex flex-col gap-3">
        {reviews.map((review) => (
          <li key={review.id}>
            <article className="flex flex-col gap-1.5 rounded-card bg-card p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Stars rating={review.rating} />
                <time
                  dateTime={review.created_at}
                  suppressHydrationWarning
                  className="text-sm text-muted-foreground"
                >
                  {formatRelativeTime(review.created_at)}
                </time>
              </div>
              <p className="whitespace-pre-line">{review.comment}</p>
              <p className="text-sm text-muted-foreground">
                @{review.buyer.username}
              </p>
            </article>
          </li>
        ))}
      </ul>
      {isFetchNextPageError && (
        <FormAlert message="More reviews didn't load." />
      )}
      {hasNextPage && (
        <Button
          variant="glass"
          className="self-center"
          disabled={isFetchingNextPage}
          onClick={() => void fetchNextPage()}
        >
          {isFetchingNextPage ? "Loading more…" : "Show more reviews"}
        </Button>
      )}
    </div>
  );
}
