"use client";

import Link from "next/link";
import { useState } from "react";

import { Plus, Store } from "lucide-react";

import { PageHeader } from "@/components/layout/page-header";
import { MyListingRow } from "@/components/sell/my-listing-row";
import { Button, buttonVariants } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { FormAlert } from "@/components/ui/form-alert";
import { Skeleton } from "@/components/ui/skeleton";
import { useResetOnHide } from "@/hooks/use-reset-on-hide";
import { genericErrorMessage } from "@/lib/forms/apply-api-errors";
import type { ListingStatus, MyListing } from "@/lib/queries/my-listings";
import {
  useDeleteListing,
  useMyListings,
  useUpdateListing,
} from "@/lib/queries/my-listings";

const tabs: { label: string; status?: ListingStatus }[] = [
  { label: "All" },
  { label: "Active", status: "active" },
  { label: "Hidden", status: "hidden" },
  { label: "Sold out", status: "sold_out" },
];

export function MyListings() {
  const [status, setStatus] = useState<ListingStatus>();
  const [pendingDelete, setPendingDelete] = useState<MyListing | null>(null);
  const {
    data,
    isError,
    refetch,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
  } = useMyListings(status);
  const updateListing = useUpdateListing();
  const deleteListing = useDeleteListing();

  useResetOnHide(() => setPendingDelete(null));

  const listings = data?.pages.flatMap((page) => page.results);
  const updatingId = updateListing.isPending
    ? updateListing.variables.id
    : null;

  async function confirmDelete() {
    if (!pendingDelete) {
      return;
    }

    const deleted = await deleteListing
      .mutateAsync(pendingDelete.id)
      .then(() => true)
      .catch(() => false);

    if (deleted) {
      setPendingDelete(null);
    }
  }

  return (
    <section className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-4 py-8">
      <PageHeader
        title="My listings"
        action={
          <Link href="/sell" className={buttonVariants()}>
            <Plus aria-hidden="true" />
            Sell
          </Link>
        }
      />
      <div
        role="group"
        aria-label="Filter by status"
        className="-mx-4 flex [scrollbar-width:none] gap-2 overflow-x-auto px-4"
      >
        {tabs.map((tab) => (
          <Button
            key={tab.label}
            variant={tab.status === status ? "default" : "glass"}
            aria-pressed={tab.status === status}
            onClick={() => setStatus(tab.status)}
          >
            {tab.label}
          </Button>
        ))}
      </div>
      {isError && !listings && (
        <div className="flex flex-col items-start gap-3">
          <FormAlert message="Your listings didn't load." />
          <Button variant="glass" onClick={() => void refetch()}>
            Try again
          </Button>
        </div>
      )}
      {!listings && !isError && (
        <div className="flex flex-col gap-3">
          <Skeleton className="h-28 rounded-card" />
          <Skeleton className="h-28 rounded-card" />
        </div>
      )}
      {listings?.length === 0 && (
        <div className="flex flex-col items-start gap-3 rounded-card bg-card p-6">
          <Store className="size-8 text-sprout" aria-hidden="true" />
          <p className="text-muted-foreground">
            {status
              ? "No listings with this status."
              : "You haven't listed anything yet."}
          </p>
        </div>
      )}
      {listings && listings.length > 0 && (
        <ul className="flex flex-col gap-3">
          {listings.map((listing) => (
            <li key={listing.id}>
              <MyListingRow
                listing={listing}
                isUpdating={updatingId === listing.id}
                onToggleHidden={() =>
                  updateListing.mutate({
                    id: listing.id,
                    changes: {
                      status: listing.status === "hidden" ? "active" : "hidden",
                    },
                  })
                }
                onDelete={() => setPendingDelete(listing)}
              />
            </li>
          ))}
        </ul>
      )}
      {updateListing.isError && <FormAlert message={genericErrorMessage} />}
      {isFetchNextPageError && (
        <FormAlert message="More listings didn't load." />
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
      <ConfirmDialog
        open={pendingDelete !== null}
        onOpenChange={(isOpen) => {
          if (!isOpen) {
            setPendingDelete(null);
          }
        }}
        title="Delete this listing?"
        description="It disappears from search, buyers' carts and your list. Past orders keep their record of it."
        confirmLabel="Delete listing"
        pendingLabel="Deleting…"
        isPending={deleteListing.isPending}
        errorMessage={deleteListing.isError ? genericErrorMessage : undefined}
        onConfirm={() => void confirmDelete()}
      />
    </section>
  );
}
