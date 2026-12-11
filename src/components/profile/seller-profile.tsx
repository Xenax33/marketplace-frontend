"use client";

import { CalendarDays, UserX } from "lucide-react";

import { ListingFeed } from "@/components/listings/listing-feed";
import { UserAvatar } from "@/components/profile/user-avatar";
import { SellerReviews } from "@/components/reviews/seller-reviews";
import { RatingSummary } from "@/components/reviews/stars";
import { Button } from "@/components/ui/button";
import { FormAlert } from "@/components/ui/form-alert";
import { Skeleton } from "@/components/ui/skeleton";
import { ApiError } from "@/lib/api/api-error";
import { displayName } from "@/lib/display-name";
import { usePublicProfile } from "@/lib/queries/profile";

const memberSinceFormat = new Intl.DateTimeFormat("en", {
  month: "long",
  year: "numeric",
});

export function SellerProfileSkeleton() {
  return (
    <div className="flex items-center gap-4">
      <Skeleton className="size-24 rounded-full" />
      <div className="flex flex-col gap-2">
        <Skeleton className="h-7 w-48" />
        <Skeleton className="h-4 w-32" />
      </div>
    </div>
  );
}

export function SellerProfile({ username }: { username: string }) {
  const { data: profile, error, refetch } = usePublicProfile(username);

  if (error instanceof ApiError && error.status === 404) {
    return (
      <div className="flex flex-col items-start gap-3 rounded-card bg-card p-6">
        <UserX className="size-8 text-sprout" aria-hidden="true" />
        <h1 className="text-2xl font-bold">Seller not found</h1>
        <p className="text-muted-foreground">
          This profile doesn&apos;t exist or is no longer active.
        </p>
      </div>
    );
  }

  if (!profile && error) {
    return (
      <div className="flex flex-col items-start gap-3">
        <FormAlert message="This profile didn't load." />
        <Button variant="glass" onClick={() => void refetch()}>
          Try again
        </Button>
      </div>
    );
  }

  if (!profile) {
    return <SellerProfileSkeleton />;
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-4">
        <UserAvatar
          src={profile.avatar}
          name={displayName(profile)}
          size="lg"
        />
        <div className="flex min-w-0 flex-col gap-1">
          <h1 className="truncate text-3xl font-bold tracking-tight">
            {displayName(profile)}
          </h1>
          <p className="text-muted-foreground">@{profile.username}</p>
          <RatingSummary
            average={profile.rating.average}
            count={profile.rating.count}
          />
        </div>
      </div>
      <p className="inline-flex items-center gap-2 text-sm text-muted-foreground">
        <CalendarDays className="size-4" aria-hidden="true" />
        Member since {memberSinceFormat.format(new Date(profile.date_joined))}
      </p>
      {profile.bio && <p className="max-w-prose">{profile.bio}</p>}
      <h2 className="pt-4 text-2xl font-bold tracking-tight">Listings</h2>
      <ListingFeed
        filters={{ seller: profile.username }}
        emptyMessage="No active listings right now."
      />
      <h2 className="pt-4 text-2xl font-bold tracking-tight">Reviews</h2>
      <SellerReviews username={profile.username} />
    </div>
  );
}
