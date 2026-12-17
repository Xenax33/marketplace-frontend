"use client";

import Image from "next/image";
import Link from "next/link";

import { cn } from "cn";
import { CircleAlert, ImageOff, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { FormAlert } from "@/components/ui/form-alert";
import { formatPrice } from "@/lib/format";
import { genericErrorMessage } from "@/lib/forms/apply-api-errors";
import type { WishlistItem } from "@/lib/queries/wishlist";
import { useToggleWishlist } from "@/lib/queries/wishlist";

function unavailableMessage(item: WishlistItem) {
  switch (item.unavailable_reason) {
    case "sold_out":
      return "Sold out";
    case "unavailable":
      return "No longer available";
    default:
      return null;
  }
}

export function WishlistItemRow({ item }: { item: WishlistItem }) {
  const removeItem = useToggleWishlist();
  const { product } = item;
  const problem = unavailableMessage(item);

  return (
    <article className="flex flex-col gap-2 rounded-card bg-card p-3">
      <div className="flex items-center gap-3">
        <div
          className={cn(
            "relative size-20 shrink-0 overflow-hidden rounded-[12px] bg-pine",
            !item.is_available && "opacity-50 grayscale",
          )}
        >
          {product.cover_image ? (
            <Image
              src={product.cover_image}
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
          <h2
            className={cn(
              "truncate font-sans text-base font-medium",
              !item.is_available && "text-muted-foreground",
            )}
          >
            {item.unavailable_reason === "unavailable" ? (
              product.title
            ) : (
              <Link
                href={`/products/${product.id}`}
                className="underline-offset-4 hover:underline"
              >
                {product.title}
              </Link>
            )}
          </h2>
          <p className="font-heading font-bold tabular-nums">
            {formatPrice(product.price)}
          </p>
          <p className="truncate text-sm text-muted-foreground">
            @{product.seller.username}
          </p>
          {problem && (
            <p className="inline-flex items-center gap-1 text-sm text-ember">
              <CircleAlert className="size-4" aria-hidden="true" />
              {problem}
            </p>
          )}
        </div>
        <Button
          variant="ghost"
          size="icon"
          aria-label={`Remove ${product.title} from wishlist`}
          className="text-destructive"
          disabled={removeItem.isPending}
          onClick={() =>
            removeItem.mutate({ productId: product.id, isWishlisted: false })
          }
        >
          <Trash2 aria-hidden="true" />
        </Button>
      </div>
      {removeItem.isError && <FormAlert message={genericErrorMessage} />}
    </article>
  );
}
