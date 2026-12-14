"use client";

import { useEffect } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import { Banknote, CreditCard } from "lucide-react";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/text-field";
import type { CardDetails, CardFormInput } from "@/lib/card";
import { cardFormSchema } from "@/lib/card";

export type PaymentChoice =
  { method: "cod" } | { method: "card"; card: CardDetails };

export type CardFieldErrors = Partial<Record<keyof CardFormInput, string>>;

type PaymentStepProps = {
  method: "cod" | "card";
  initialCard?: CardDetails;
  onMethodChange: (method: "cod" | "card") => void;
  onContinue: (payment: PaymentChoice) => void;
  cardErrors?: CardFieldErrors;
  error?: string;
};

const cardFields = ["number", "expiry", "cvc"] as const;

function toCardFormValues(card?: CardDetails): CardFormInput {
  if (!card) {
    return { number: "", expiry: "", cvc: "" };
  }

  return {
    number: card.number,
    expiry: `${String(card.exp_month).padStart(2, "0")}/${String(card.exp_year).slice(-2)}`,
    cvc: card.cvc,
  };
}

const methods = [
  { value: "cod", label: "Cash on delivery", icon: Banknote },
  { value: "card", label: "Card", icon: CreditCard },
] as const;

export function PaymentStep({
  method,
  initialCard,
  onMethodChange,
  onContinue,
  cardErrors,
  error,
}: PaymentStepProps) {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<CardFormInput, unknown, CardDetails>({
    resolver: zodResolver(cardFormSchema),
    defaultValues: toCardFormValues(initialCard),
  });

  useEffect(() => {
    for (const field of cardFields) {
      const message = cardErrors?.[field];

      if (message) {
        setError(field, { message });
      }
    }
  }, [cardErrors, setError]);

  return (
    <form
      noValidate
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        if (method === "cod") {
          event.preventDefault();
          onContinue({ method: "cod" });
          return;
        }

        void handleSubmit((card) => onContinue({ method: "card", card }))(
          event,
        );
      }}
    >
      <fieldset className="grid gap-3 sm:grid-cols-2">
        <legend className="sr-only">Payment method</legend>
        {methods.map(({ value, label, icon: Icon }) => (
          <label
            key={value}
            className="flex min-h-14 cursor-pointer items-center gap-3 rounded-card border border-transparent bg-card px-4 transition-colors has-checked:border-sprout has-focus-visible:ring-3 has-focus-visible:ring-ring/50"
          >
            <input
              type="radio"
              name="payment-method"
              className="size-5 accent-forest"
              checked={method === value}
              onChange={() => onMethodChange(value)}
            />
            <Icon className="size-5 text-sprout" aria-hidden="true" />
            <span className="font-medium">{label}</span>
          </label>
        ))}
      </fieldset>
      {method === "cod" ? (
        <p className="text-sm text-muted-foreground">
          Pay each seller in cash when your order arrives.
        </p>
      ) : (
        <div className="flex flex-col gap-4 rounded-card bg-card p-4">
          <p className="text-sm text-muted-foreground">
            This is a demo store. Use the test card 4242 4242 4242 4242 with any
            future expiry and any CVC.
          </p>
          <TextField
            label="Card number"
            inputMode="numeric"
            autoComplete="cc-number"
            placeholder="4242 4242 4242 4242"
            error={errors.number?.message}
            {...register("number")}
          />
          <div className="grid grid-cols-2 gap-3">
            <TextField
              label="Expiry (MM/YY)"
              inputMode="numeric"
              autoComplete="cc-exp"
              placeholder="12/28"
              error={errors.expiry?.message}
              {...register("expiry")}
            />
            <TextField
              label="CVC"
              inputMode="numeric"
              autoComplete="cc-csc"
              placeholder="123"
              error={errors.cvc?.message}
              {...register("cvc")}
            />
          </div>
        </div>
      )}
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <Button type="submit" size="lg">
        Review order
      </Button>
    </form>
  );
}
