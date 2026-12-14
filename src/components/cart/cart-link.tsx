"use client";

import Link from "next/link";

import { ShoppingBag } from "lucide-react";
import { m } from "motion/react";

import { buttonVariants } from "@/components/ui/button";
import { cartTargetAttribute } from "@/lib/fly-to-cart-markers";
import { springs } from "@/lib/motion/springs";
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
      {itemCount > 0 && (
        <m.span
          key={itemCount}
          aria-hidden="true"
          initial={{ scale: 0.4 }}
          animate={{ scale: 1 }}
          transition={springs.pop}
          className="absolute top-1 right-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-xs font-semibold text-primary-foreground tabular-nums"
        >
          {itemCount > 99 ? "99+" : itemCount}
        </m.span>
      )}
    </Link>
  );
}
