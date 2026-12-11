"use client";

import Link from "next/link";
import { useState } from "react";

import { Check, LogIn, MessageCircle, Pencil, ShoppingBag } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { z } from "zod";

import type { Flight } from "@/components/cart/fly-to-cart";
import { FlyToCart } from "@/components/cart/fly-to-cart";
import { StartChatSheet } from "@/components/chat/start-chat-sheet";
import { Button, buttonVariants } from "@/components/ui/button";
import { useResetOnHide } from "@/hooks/use-reset-on-hide";
import { useSessionStatus } from "@/hooks/use-session-status";
import { ApiError } from "@/lib/api/api-error";
import {
  cartTargetAttribute,
  listingCoverAttribute,
} from "@/lib/fly-to-cart-markers";
import { formatPrice } from "@/lib/format";
import { genericErrorMessage } from "@/lib/forms/apply-api-errors";
import { useAddToCart } from "@/lib/queries/cart";
import type { ListingDetail } from "@/lib/queries/listings";
import { useMyProfile } from "@/lib/queries/profile";

const cartErrorSchema = z.record(z.string(), z.array(z.string()));

function addToCartErrorMessage(error: unknown) {
  const parsed = cartErrorSchema.safeParse(
    error instanceof ApiError ? error.body : null,
  );

  return parsed.success
    ? Object.values(parsed.data).flat().join(" ") || genericErrorMessage
    : genericErrorMessage;
}

function measureFlight(imageUrl: string): Flight | null {
  const source = document.querySelector(`[${listingCoverAttribute}]`);
  const target = document.querySelector(`[${cartTargetAttribute}]`);

  if (!source || !target) {
    return null;
  }

  return {
    imageUrl,
    from: source.getBoundingClientRect(),
    to: target.getBoundingClientRect(),
  };
}

export function AddToCartBar({ listing }: { listing: ListingDetail }) {
  const status = useSessionStatus();
  const { data: profile } = useMyProfile();
  const addToCart = useAddToCart();
  const prefersReducedMotion = useReducedMotion();
  const [flight, setFlight] = useState<Flight | null>(null);
  const [wasAdded, setWasAdded] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const isOwnListing = profile?.username === listing.seller.username;
  const isSoldOut = listing.status === "sold_out";

  useResetOnHide(() => setIsChatOpen(false));

  async function handleAdd() {
    setWasAdded(false);

    try {
      await addToCart.mutateAsync(listing.id);
      setWasAdded(true);

      if (!prefersReducedMotion && listing.cover_image) {
        setFlight(measureFlight(listing.cover_image));
      }
    } catch {
      return;
    }
  }

  function action() {
    if (status === "unknown") {
      return (
        <Button size="lg" className="flex-1" disabled>
          <ShoppingBag aria-hidden="true" />
          Add to cart
        </Button>
      );
    }

    if (status !== "authenticated") {
      return (
        <Link
          href={`/login?next=${encodeURIComponent(`/listings/${listing.id}`)}`}
          className={buttonVariants({ size: "lg", className: "flex-1" })}
        >
          <LogIn aria-hidden="true" />
          Log in to buy
        </Link>
      );
    }

    if (isOwnListing) {
      return (
        <Link
          href={`/my-listings/${listing.id}/edit`}
          className={buttonVariants({
            variant: "glass",
            size: "lg",
            className: "flex-1",
          })}
        >
          <Pencil aria-hidden="true" />
          Edit your listing
        </Link>
      );
    }

    return (
      <>
        <Button
          variant="glass"
          size="icon"
          aria-label="Chat with seller"
          className="size-12"
          onClick={() => setIsChatOpen(true)}
        >
          <MessageCircle aria-hidden="true" />
        </Button>
        <Button
          size="lg"
          className="flex-1"
          disabled={isSoldOut || addToCart.isPending}
          onClick={() => void handleAdd()}
        >
          {wasAdded ? (
            <Check aria-hidden="true" />
          ) : (
            <ShoppingBag aria-hidden="true" />
          )}
          {isSoldOut
            ? "Sold out"
            : addToCart.isPending
              ? "Adding…"
              : wasAdded
                ? "Added, add another"
                : "Add to cart"}
        </Button>
      </>
    );
  }

  return (
    <>
      <div className="fixed inset-x-4 bottom-[calc(env(safe-area-inset-bottom)+6.25rem)] z-30 flex flex-col gap-2 rounded-sheet glass p-3 md:static md:inset-auto md:z-auto md:bg-transparent md:p-0 md:shadow-none md:backdrop-blur-none md:[border:none]">
        <div className="flex items-center gap-3">
          <p className="font-heading text-xl font-extrabold tabular-nums md:hidden">
            {formatPrice(listing.price)}
          </p>
          {action()}
        </div>
        {wasAdded && (
          <p role="status" className="text-center text-sm md:text-left">
            Added to your cart.{" "}
            <Link
              href="/cart"
              className="font-medium text-sprout underline-offset-4 hover:underline"
            >
              View cart
            </Link>
          </p>
        )}
        {addToCart.isError && (
          <p role="alert" className="text-sm text-destructive">
            {addToCartErrorMessage(addToCart.error)}
          </p>
        )}
      </div>
      <div aria-hidden="true" className="h-24 md:hidden" />
      {status === "authenticated" && !isOwnListing && (
        <StartChatSheet
          open={isChatOpen}
          onOpenChange={setIsChatOpen}
          listingId={listing.id}
          sellerUsername={listing.seller.username}
        />
      )}
      {flight && <FlyToCart flight={flight} onDone={() => setFlight(null)} />}
    </>
  );
}
