"use client";

import Link from "next/link";
import { useState } from "react";

import { cn } from "cn";
import { Check, ShoppingBag } from "lucide-react";

import { AddressStep } from "@/components/checkout/address-step";
import type {
  CheckoutFailure,
  CheckoutStep,
} from "@/components/checkout/checkout-errors";
import { describeCheckoutFailure } from "@/components/checkout/checkout-errors";
import { OrderPlaced } from "@/components/checkout/order-placed";
import type { PaymentChoice } from "@/components/checkout/payment-step";
import { PaymentStep } from "@/components/checkout/payment-step";
import { ReviewStep } from "@/components/checkout/review-step";
import { Button, buttonVariants } from "@/components/ui/button";
import { FormAlert } from "@/components/ui/form-alert";
import { Skeleton } from "@/components/ui/skeleton";
import type { Address } from "@/lib/queries/addresses";
import { useMyAddresses } from "@/lib/queries/addresses";
import { useCart } from "@/lib/queries/cart";
import type { PlacedOrder } from "@/lib/queries/checkout";
import { usePlaceOrder } from "@/lib/queries/checkout";

const steps: { step: CheckoutStep; label: string }[] = [
  { step: 0, label: "Address" },
  { step: 1, label: "Payment" },
  { step: 2, label: "Review" },
];

function Stepper({
  current,
  onGoTo,
}: {
  current: CheckoutStep;
  onGoTo: (step: CheckoutStep) => void;
}) {
  return (
    <ol className="flex items-center gap-2 text-sm">
      {steps.map(({ step, label }) => {
        const isDone = step < current;
        const isCurrent = step === current;

        return (
          <li key={label} className="flex flex-1 items-center gap-2">
            <button
              type="button"
              disabled={!isDone}
              aria-current={isCurrent ? "step" : undefined}
              onClick={() => onGoTo(step)}
              className={cn(
                "flex min-h-11 items-center gap-2 rounded-full pr-3 font-medium disabled:cursor-default",
                isCurrent || isDone
                  ? "text-foreground"
                  : "text-muted-foreground",
              )}
            >
              <span
                className={cn(
                  "flex size-7 items-center justify-center rounded-full border tabular-nums",
                  isDone && "border-primary bg-primary text-primary-foreground",
                  isCurrent && "border-sprout text-sprout",
                )}
              >
                {isDone ? (
                  <Check className="size-4" aria-hidden="true" />
                ) : (
                  step + 1
                )}
              </span>
              {label}
            </button>
          </li>
        );
      })}
    </ol>
  );
}

export function CheckoutFlow() {
  const { data: cart, isError: isCartError, refetch: refetchCart } = useCart();
  const { data: addressPage } = useMyAddresses();
  const placeOrder = usePlaceOrder();
  const [step, setStep] = useState<CheckoutStep>(0);
  const [chosenAddress, setChosenAddress] = useState<Address | null>(null);
  const [method, setMethod] = useState<"cod" | "card">("cod");
  const [payment, setPayment] = useState<PaymentChoice | null>(null);
  const [failure, setFailure] = useState<CheckoutFailure | null>(null);
  const [placedOrders, setPlacedOrders] = useState<PlacedOrder[] | null>(null);

  const defaultAddress =
    addressPage?.results.find((address) => address.is_default) ?? null;
  const address = chosenAddress ?? defaultAddress;

  if (placedOrders) {
    return <OrderPlaced orders={placedOrders} />;
  }

  if (!cart && isCartError) {
    return (
      <div className="flex flex-col items-start gap-3">
        <FormAlert message="Your cart didn't load." />
        <Button variant="glass" onClick={() => void refetchCart()}>
          Try again
        </Button>
      </div>
    );
  }

  if (!cart) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-11" />
        <Skeleton className="h-40 rounded-card" />
      </div>
    );
  }

  if (Number(cart.total) <= 0) {
    return (
      <div className="flex flex-col items-start gap-3 rounded-card bg-card p-6">
        <ShoppingBag className="size-8 text-sprout" aria-hidden="true" />
        <h2 className="text-xl font-bold">Nothing to check out</h2>
        <p className="text-muted-foreground">
          Your cart has no items that can be bought right now.
        </p>
        <Link href="/cart" className={buttonVariants()}>
          Go to cart
        </Link>
      </div>
    );
  }

  function goTo(nextStep: CheckoutStep) {
    setFailure(null);
    setStep(nextStep);
  }

  async function submitOrder() {
    if (!cart || !address || !payment) {
      return;
    }

    setFailure(null);

    try {
      const { orders } = await placeOrder.mutateAsync({
        address: address.id,
        payment_method: payment.method,
        card: payment.method === "card" ? payment.card : undefined,
        expected_total: cart.total,
      });
      setPayment(null);
      setPlacedOrders(orders);
    } catch (error) {
      const nextFailure = describeCheckoutFailure(error);

      if (nextFailure.cartChanged) {
        await refetchCart();
      }

      setFailure(nextFailure);
      setStep(nextFailure.step);
    }
  }

  const stepError = failure?.step === step ? failure.message : undefined;

  return (
    <div className="flex flex-col gap-6">
      <Stepper current={step} onGoTo={goTo} />
      {step === 0 && (
        <AddressStep
          selectedId={address?.id ?? null}
          onSelect={setChosenAddress}
          onContinue={() => goTo(1)}
          error={stepError}
        />
      )}
      {step === 1 && (
        <PaymentStep
          method={method}
          initialCard={payment?.method === "card" ? payment.card : undefined}
          onMethodChange={setMethod}
          cardErrors={failure?.step === 1 ? failure.cardErrors : undefined}
          error={stepError}
          onContinue={(choice) => {
            setPayment(choice);
            goTo(2);
          }}
        />
      )}
      {step === 2 && address && payment && (
        <ReviewStep
          cart={cart}
          address={address}
          payment={payment}
          isPlacing={placeOrder.isPending}
          error={stepError}
          onPlaceOrder={() => void submitOrder()}
        />
      )}
    </div>
  );
}
