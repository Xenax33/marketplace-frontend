"use client";

import Image from "next/image";
import Link from "next/link";

import { cn } from "cn";
import { CircleAlert, ImageOff, Trash2 } from "lucide-react";

import { QuantityStepper } from "@/components/cart/quantity-stepper";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/format";
import type { CartItem } from "@/lib/queries/cart";

function unavailableMessage(item: CartItem) {
  switch (item.unavailable_reason) {
    case "sold_out":
      return "Sold out";
    case "not_enough_stock":
      return `Only ${item.listing.available_quantity} left`;
    case "unavailable":
      return "No longer available";
    default:
      return null;
  }
}

type CartItemRowProps = {
  item: CartItem;
  isBusy: boolean;
  onQuantityChange: (quantity: number) => void;
  onRemove: () => void;
};

export function CartItemRow({
  item,
  isBusy,
  onQuantityChange,
  onRemove,
}: CartItemRowProps) {
  const { listing } = item;
  const problem = unavailableMessage(item);
  const canFixQuantity =
    item.unavailable_reason === "not_enough_stock" &&
    listing.available_quantity > 0;

  return (
    <article className="flex gap-3 py-3">
      <div
        className={cn(
          "relative size-20 shrink-0 overflow-hidden rounded-[12px] bg-pine",
          !item.is_available && "opacity-50 grayscale",
        )}
      >
        {listing.cover_image ? (
          <Image
            src={listing.cover_image}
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
        <h3
          className={cn(
            "truncate font-sans text-base font-medium",
            !item.is_available && "text-muted-foreground",
          )}
        >
          <Link
            href={`/listings/${listing.id}`}
            className="underline-offset-4 hover:underline"
          >
            {listing.title}
          </Link>
        </h3>
        <p className="text-sm text-muted-foreground tabular-nums">
          {formatPrice(listing.price)} each
        </p>
        {problem && (
          <p className="inline-flex items-center gap-1 text-sm text-ember">
            <CircleAlert className="size-4" aria-hidden="true" />
            {problem}
          </p>
        )}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          {item.is_available ? (
            <QuantityStepper
              quantity={item.quantity}
              max={listing.available_quantity}
              label={listing.title}
              disabled={isBusy}
              onChange={onQuantityChange}
            />
          ) : canFixQuantity ? (
            <Button
              variant="glass"
              disabled={isBusy}
              onClick={() => onQuantityChange(listing.available_quantity)}
            >
              Change to {listing.available_quantity}
            </Button>
          ) : (
            <span />
          )}
          <div className="flex items-center gap-1">
            {item.is_available && (
              <p className="font-heading font-bold tabular-nums">
                {formatPrice(item.subtotal)}
              </p>
            )}
            <Button
              variant="ghost"
              size="icon"
              aria-label={`Remove ${listing.title}`}
              className="text-destructive"
              disabled={isBusy}
              onClick={onRemove}
            >
              <Trash2 aria-hidden="true" />
            </Button>
          </div>
        </div>
      </div>
    </article>
  );
}
