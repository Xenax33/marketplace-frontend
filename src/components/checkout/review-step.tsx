"use client";

import { Banknote, CreditCard, MapPin } from "lucide-react";

import type { PaymentChoice } from "@/components/checkout/payment-step";
import { Button } from "@/components/ui/button";
import { FormAlert } from "@/components/ui/form-alert";
import { lastFourDigits } from "@/lib/card";
import { formatPrice } from "@/lib/format";
import type { Address } from "@/lib/queries/addresses";
import type { Cart } from "@/lib/queries/cart";

type ReviewStepProps = {
  cart: Cart;
  address: Address;
  payment: PaymentChoice;
  isPlacing: boolean;
  error?: string;
  onPlaceOrder: () => void;
};

export function ReviewStep({
  cart,
  address,
  payment,
  isPlacing,
  error,
  onPlaceOrder,
}: ReviewStepProps) {
  const groups = cart.sellers
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => item.is_available),
    }))
    .filter((group) => group.items.length > 0);
  const orderCount = groups.length;

  return (
    <div className="flex flex-col gap-4">
      <ul className="flex flex-col gap-3">
        {groups.map((group) => (
          <li
            key={group.seller.username}
            className="flex flex-col gap-2 rounded-card bg-card p-4"
          >
            <p className="text-sm text-muted-foreground">
              From @{group.seller.username}
            </p>
            <ul className="flex flex-col gap-1">
              {group.items.map((item) => (
                <li key={item.id} className="flex justify-between gap-3">
                  <span className="truncate">
                    {item.quantity} × {item.listing.title}
                  </span>
                  <span className="shrink-0 tabular-nums">
                    {formatPrice(item.subtotal)}
                  </span>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
      <dl className="flex flex-col gap-3 rounded-card bg-card p-4 text-sm">
        <div className="flex gap-3">
          <dt className="sr-only">Delivery address</dt>
          <MapPin className="size-5 shrink-0 text-sprout" aria-hidden="true" />
          <dd>
            {address.full_name}, {address.line1}, {address.city}
          </dd>
        </div>
        <div className="flex gap-3">
          <dt className="sr-only">Payment</dt>
          {payment.method === "card" ? (
            <CreditCard
              className="size-5 shrink-0 text-sprout"
              aria-hidden="true"
            />
          ) : (
            <Banknote
              className="size-5 shrink-0 text-sprout"
              aria-hidden="true"
            />
          )}
          <dd>
            {payment.method === "card"
              ? `Card ending in ${lastFourDigits(payment.card)}`
              : "Cash on delivery"}
          </dd>
        </div>
      </dl>
      <FormAlert message={error} />
      <div className="sticky bottom-[calc(env(safe-area-inset-bottom)+6.25rem)] flex items-center justify-between gap-4 rounded-sheet glass p-4 md:bottom-4">
        <div className="flex flex-col">
          <span className="text-sm text-muted-foreground">
            {orderCount === 1 ? "Total" : `Total for ${orderCount} orders`}
          </span>
          <span className="font-heading text-2xl font-extrabold tabular-nums">
            {formatPrice(cart.total)}
          </span>
        </div>
        <Button size="lg" disabled={isPlacing} onClick={onPlaceOrder}>
          {isPlacing ? "Placing order…" : "Place order"}
        </Button>
      </div>
    </div>
  );
}
