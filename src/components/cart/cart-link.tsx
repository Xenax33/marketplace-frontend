"use client";

import Link from "next/link";

import { ShoppingBag } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { CountBadge } from "@/components/ui/count-badge";
import { cartTargetAttribute } from "@/lib/fly-to-cart-markers";
import { useCart } from "@/lib/queries/cart";

export function CartLink() {
  const { data: cart } = useCart();
  const itemCount = cart?.item_count ?? 0;

  return (
    <Link
      href="/cart"
      aria-label={
        itemCount
          ? `Cart, ${itemCount} ${itemCount === 1 ? "item" : "items"}`
          : "Cart"
      }
      className={buttonVariants({
        variant: "ghost",
        size: "icon",
        className: "relative",
      })}
      {...{ [cartTargetAttribute]: "" }}
    >
      <ShoppingBag aria-hidden="true" />
      <CountBadge count={itemCount} />
    </Link>
  );
}
