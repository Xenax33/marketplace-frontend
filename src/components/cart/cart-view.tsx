"use client";

import Link from "next/link";

import { ShoppingBag, Truck } from "lucide-react";

import { CartItemRow } from "@/components/cart/cart-item-row";
import { PageHeader } from "@/components/layout/page-header";
import { UserAvatar } from "@/components/profile/user-avatar";
import { Button, buttonVariants } from "@/components/ui/button";
import { FormAlert } from "@/components/ui/form-alert";
import { Skeleton } from "@/components/ui/skeleton";
import { formatPrice } from "@/lib/format";
import { genericErrorMessage } from "@/lib/forms/apply-api-errors";
import {
  useCart,
  useRemoveCartItem,
  useUpdateCartQuantity,
} from "@/lib/queries/cart";

function EmptyCart() {
  return (
    <div className="flex flex-col items-start gap-3 rounded-card bg-card p-6">
      <ShoppingBag className="size-8 text-sprout" aria-hidden="true" />
      <h2 className="text-xl font-bold">Your cart is empty</h2>
      <p className="text-muted-foreground">
        Find something you like and add it here.
      </p>
      <Link href="/search" className={buttonVariants()}>
        Browse listings
      </Link>
    </div>
  );
}

export function CartView() {
  const { data: cart, isError, refetch, isFetching } = useCart();
  const updateQuantity = useUpdateCartQuantity();
  const removeItem = useRemoveCartItem();

  if (isError && !cart) {
    return (
      <div className="flex flex-col items-start gap-3">
        <FormAlert message="Your cart didn't load." />
        <Button variant="glass" onClick={() => void refetch()}>
          Try again
        </Button>
      </div>
    );
  }

  if (!cart) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-40 rounded-card" />
        <Skeleton className="h-40 rounded-card" />
      </div>
    );
  }

  if (cart.sellers.length === 0) {
    return <EmptyCart />;
  }

  const hasBuyableItems = Number(cart.total) > 0;
  const sellerCount = cart.sellers.length;

  return (
    <div className="flex flex-col gap-4">
      {sellerCount > 1 && (
        <p className="inline-flex items-center gap-2 text-sm text-muted-foreground">
          <Truck className="size-4 shrink-0" aria-hidden="true" />
          {`Items from ${sellerCount} sellers ship separately, as ${sellerCount} orders.`}
        </p>
      )}
      <ul className="flex flex-col gap-4">
        {cart.sellers.map((group) => (
          <li
            key={group.seller.username}
            className="flex flex-col rounded-card bg-card px-4 pt-3 pb-4"
          >
            <Link
              href={`/users/${group.seller.username}`}
              className="flex min-h-11 items-center gap-2 border-b pb-2 font-medium"
            >
              <UserAvatar
                src={group.seller.avatar}
                name={group.seller.username}
              />
              <span>Sold by @{group.seller.username}</span>
            </Link>
            <ul className="divide-y">
              {group.items.map((item) => (
                <li key={item.id}>
                  <CartItemRow
                    item={item}
                    isBusy={
                      (updateQuantity.isPending &&
                        updateQuantity.variables.itemId === item.id) ||
                      (removeItem.isPending && removeItem.variables === item.id)
                    }
                    onQuantityChange={(quantity) =>
                      updateQuantity.mutate({ itemId: item.id, quantity })
                    }
                    onRemove={() => removeItem.mutate(item.id)}
                  />
                </li>
              ))}
            </ul>
            <p className="flex justify-between border-t pt-3 text-sm">
              <span className="text-muted-foreground">Seller subtotal</span>
              <span className="font-medium tabular-nums">
                {formatPrice(group.subtotal)}
              </span>
            </p>
          </li>
        ))}
      </ul>
      {(updateQuantity.isError || removeItem.isError) && (
        <FormAlert message={genericErrorMessage} />
      )}
      <div className="sticky bottom-[calc(env(safe-area-inset-bottom)+6.25rem)] flex items-center justify-between gap-4 rounded-sheet glass p-4 md:bottom-4">
        <div className="flex flex-col">
          <span className="text-sm text-muted-foreground">Total</span>
          <span
            data-stale={isFetching}
            className="font-heading text-2xl font-extrabold tabular-nums transition-opacity data-[stale=true]:opacity-60"
          >
            {formatPrice(cart.total)}
          </span>
        </div>
        {hasBuyableItems ? (
          <Link href="/checkout" className={buttonVariants({ size: "lg" })}>
            Checkout
          </Link>
        ) : (
          <Button size="lg" disabled>
            Checkout
          </Button>
        )}
      </div>
    </div>
  );
}

export function CartPageContent() {
  return (
    <section className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-4 py-8">
      <PageHeader title="Cart" />
      <CartView />
    </section>
  );
}
