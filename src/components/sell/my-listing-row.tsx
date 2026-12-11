import Image from "next/image";
import Link from "next/link";

import type { LucideIcon } from "lucide-react";
import {
  CircleCheck,
  Eye,
  EyeOff,
  ImageOff,
  PackageX,
  Pencil,
  Trash2,
} from "lucide-react";

import { Button, buttonVariants } from "@/components/ui/button";
import { formatPrice } from "@/lib/format";
import type { ListingStatus, MyListing } from "@/lib/queries/my-listings";

const statusDisplay: Record<
  ListingStatus,
  { label: string; icon: LucideIcon; className: string }
> = {
  active: { label: "Active", icon: CircleCheck, className: "text-sprout" },
  hidden: { label: "Hidden", icon: EyeOff, className: "text-lichen" },
  sold_out: { label: "Sold out", icon: PackageX, className: "text-ember" },
};

type MyListingRowProps = {
  listing: MyListing;
  isUpdating: boolean;
  onToggleHidden: () => void;
  onDelete: () => void;
};

export function MyListingRow({
  listing,
  isUpdating,
  onToggleHidden,
  onDelete,
}: MyListingRowProps) {
  const status = statusDisplay[listing.status ?? "active"];
  const isHidden = listing.status === "hidden";
  const cover = listing.images.toSorted(
    (first, second) => (first.position ?? 0) - (second.position ?? 0),
  )[0];

  return (
    <article className="flex gap-3 rounded-card bg-card p-3">
      <div className="relative size-20 shrink-0 overflow-hidden rounded-[12px] bg-pine">
        {cover ? (
          <Image
            src={cover.image}
            alt=""
            fill
            sizes="80px"
            className="object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-lichen">
            <ImageOff className="size-6" aria-hidden="true" />
          </div>
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        {isHidden ? (
          <h2 className="truncate font-sans text-base font-medium">
            {listing.title}
          </h2>
        ) : (
          <h2 className="truncate font-sans text-base font-medium">
            <Link
              href={`/listings/${listing.id}`}
              className="underline-offset-4 hover:underline"
            >
              {listing.title}
            </Link>
          </h2>
        )}
        <p className="font-heading font-bold tabular-nums">
          {formatPrice(listing.price)}
        </p>
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
          <span
            className={`inline-flex items-center gap-1 ${status.className}`}
          >
            <status.icon className="size-4" aria-hidden="true" />
            {status.label}
          </span>
          <span className="text-muted-foreground">
            {listing.quantity ?? 0} in stock
          </span>
        </p>
        <div className="-ml-2 flex gap-1">
          <Link
            href={`/my-listings/${listing.id}/edit`}
            aria-label={`Edit ${listing.title}`}
            className={buttonVariants({ variant: "ghost", size: "icon" })}
          >
            <Pencil aria-hidden="true" />
          </Link>
          <Button
            variant="ghost"
            size="icon"
            aria-label={
              isHidden ? `Show ${listing.title}` : `Hide ${listing.title}`
            }
            disabled={isUpdating}
            onClick={onToggleHidden}
          >
            {isHidden ? (
              <Eye aria-hidden="true" />
            ) : (
              <EyeOff aria-hidden="true" />
            )}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label={`Delete ${listing.title}`}
            className="text-destructive"
            onClick={onDelete}
          >
            <Trash2 aria-hidden="true" />
          </Button>
        </div>
      </div>
    </article>
  );
}
