import Link from "next/link";

import { Heart } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";

export function WishlistLink() {
  return (
    <Link
      href="/wishlist"
      aria-label="Wishlist"
      className={buttonVariants({ variant: "ghost", size: "icon" })}
    >
      <Heart aria-hidden="true" />
    </Link>
  );
}
