"use client";

import Link from "next/link";

import { cn } from "cn";
import { Heart } from "lucide-react";
import { m } from "motion/react";

import { useSessionStatus } from "@/hooks/use-session-status";
import { springs } from "@/lib/motion/springs";
import { useMyProfile } from "@/lib/queries/profile";
import { useToggleWishlist } from "@/lib/queries/wishlist";

type WishlistButtonProps = {
  product: { id: number; title: string; seller: { username: string } };
  isWishlisted: boolean;
  showsWishlistState: boolean;
  className?: string;
};

const buttonClassName =
  "flex size-11 items-center justify-center rounded-full glass text-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50";

export function WishlistButton({
  product,
  isWishlisted,
  showsWishlistState,
  className,
}: WishlistButtonProps) {
  const status = useSessionStatus();
  const { data: profile, isError: isProfileError } = useMyProfile();
  const toggleWishlist = useToggleWishlist();
  const label = `Save ${product.title} to wishlist`;

  if (status === "unknown") {
    return null;
  }

  if (status !== "authenticated") {
    return (
      <Link
        href={`/login?next=${encodeURIComponent(`/products/${product.id}`)}`}
        aria-label={`Log in to save ${product.title} to your wishlist`}
        className={cn(buttonClassName, className)}
      >
        <Heart className="size-5" aria-hidden="true" />
      </Link>
    );
  }

  if (!showsWishlistState || (!profile && !isProfileError)) {
    return null;
  }

  if (profile?.username === product.seller.username) {
    return null;
  }

  return (
    <div className={cn("flex flex-col items-end gap-1", className)}>
      <button
        type="button"
        aria-label={label}
        aria-pressed={isWishlisted}
        aria-disabled={toggleWishlist.isPending || undefined}
        className={buttonClassName}
        onClick={() => {
          if (toggleWishlist.isPending) {
            return;
          }

          toggleWishlist.mutate({
            productId: product.id,
            isWishlisted: !isWishlisted,
          });
        }}
      >
        <m.span
          key={String(isWishlisted)}
          initial={isWishlisted ? { scale: 0.5 } : false}
          animate={{ scale: 1 }}
          transition={springs.pop}
          className="flex"
        >
          <Heart
            aria-hidden="true"
            className={cn("size-5", isWishlisted && "fill-ember text-ember")}
          />
        </m.span>
      </button>
      {toggleWishlist.isError && (
        <p
          role="alert"
          className="rounded-full glass px-3 py-1 text-xs text-destructive"
        >
          Wishlist didn&apos;t update. Try again.
        </p>
      )}
    </div>
  );
}
