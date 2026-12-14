"use client";

import { use } from "react";

import { PackageX } from "lucide-react";

import { PageHeader } from "@/components/layout/page-header";
import { EditListingForm } from "@/components/sell/edit-listing-form";
import { PhotoManager } from "@/components/sell/photo-manager";
import { Button } from "@/components/ui/button";
import { FormAlert } from "@/components/ui/form-alert";
import { Skeleton } from "@/components/ui/skeleton";
import { ApiError } from "@/lib/api/api-error";
import { useMyListing } from "@/lib/queries/my-listings";

export function EditListingSkeleton() {
  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Skeleton className="aspect-square" />
        <Skeleton className="aspect-square" />
      </div>
      <Skeleton className="h-12" />
      <Skeleton className="h-28" />
    </div>
  );
}

export function EditListing({ params }: { params: Promise<{ id: string }> }) {
  const listingId = Number(use(params).id);
  const { data: listing, error, refetch } = useMyListing(listingId);

  return (
    <>
      <PageHeader
        title="Edit listing"
        backHref="/my-listings"
        backLabel="Back to my listings"
      />
      {error instanceof ApiError && error.status === 404 ? (
        <div className="flex flex-col items-start gap-3 rounded-card bg-card p-6">
          <PackageX className="size-8 text-sprout" aria-hidden="true" />
          <p className="text-muted-foreground">
            This listing doesn&apos;t exist or isn&apos;t yours.
          </p>
        </div>
      ) : listing ? (
        <>
          <PhotoManager listing={listing} />
          <EditListingForm key={listing.id} listing={listing} />
        </>
      ) : error ? (
        <div className="flex flex-col items-start gap-3">
          <FormAlert message="This listing didn't load." />
          <Button variant="glass" onClick={() => void refetch()}>
            Try again
          </Button>
        </div>
      ) : (
        <EditListingSkeleton />
      )}
    </>
  );
}
