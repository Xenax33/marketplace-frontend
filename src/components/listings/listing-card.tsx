import Image from "next/image";
import Link from "next/link";

import { ImageOff, MapPin } from "lucide-react";

import { conditionLabels, formatPrice, formatRelativeTime } from "@/lib/format";
import type { ListingSummary } from "@/lib/queries/listings";

export function ListingCard({ listing }: { listing: ListingSummary }) {
  return (
    <Link
      href={`/listings/${listing.id}`}
      className="group flex h-full flex-col gap-2 rounded-card bg-card p-2 shadow-[0_8px_24px_-16px_rgb(0_0_0/0.8)] transition-transform duration-200 ease-spring outline-none focus-visible:ring-3 focus-visible:ring-ring/50 motion-safe:active:[transform:perspective(600px)_rotateX(3deg)_scale(0.97)]"
    >
      <div className="relative aspect-square overflow-hidden rounded-[12px] bg-pine">
        {listing.cover_image ? (
          <Image
            src={listing.cover_image}
            alt=""
            fill
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
            className="object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-lichen">
            <ImageOff className="size-8" aria-hidden="true" />
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1 px-1 pb-1">
        <p className="font-heading text-lg leading-tight font-bold tabular-nums">
          {formatPrice(listing.price)}
        </p>
        <h3 className="line-clamp-2 font-sans text-sm">{listing.title}</h3>
        <p className="mt-auto flex items-center gap-1 pt-1 text-xs text-muted-foreground">
          <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
          <span className="truncate">{listing.city}</span>
          <span aria-hidden="true">,</span>
          <span className="shrink-0">{conditionLabels[listing.condition]}</span>
        </p>
        <time
          dateTime={listing.created_at}
          suppressHydrationWarning
          className="text-xs text-muted-foreground"
        >
          {formatRelativeTime(listing.created_at)}
        </time>
      </div>
    </Link>
  );
}
