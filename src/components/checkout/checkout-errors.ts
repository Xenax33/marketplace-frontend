import { z } from "zod";

import type { CardFieldErrors } from "@/components/checkout/payment-step";
import { ApiError } from "@/lib/api/api-error";
import { genericErrorMessage } from "@/lib/forms/apply-api-errors";

export type CheckoutStep = 0 | 1 | 2;

export type CheckoutFailure = {
  step: CheckoutStep;
  message?: string;
  cardErrors?: CardFieldErrors;
  cartChanged?: boolean;
};

const messages = z.array(z.string());

const checkoutErrorSchema = z.object({
  detail: z.string().optional(),
  non_field_errors: messages.optional(),
  address: messages.optional(),
  card: z
    .union([
      messages,
      z.object({
        number: messages.optional(),
        exp_month: messages.optional(),
        exp_year: messages.optional(),
        cvc: messages.optional(),
      }),
    ])
    .optional(),
});

function joined(list?: string[]) {
  return list?.join(" ");
}

export function describeCheckoutFailure(error: unknown): CheckoutFailure {
  if (!(error instanceof ApiError)) {
    return { step: 2, message: genericErrorMessage };
  }

  const parsed = checkoutErrorSchema.safeParse(error.body);
  const body = parsed.success ? parsed.data : {};

  if (error.status === 409) {
    return {
      step: 2,
      message: body.detail ?? "Your cart changed. Please review it.",
      cartChanged: true,
    };
  }

  if (body.address) {
    return { step: 0, message: joined(body.address) };
  }

  if (Array.isArray(body.card)) {
    return { step: 1, message: joined(body.card) };
  }

  if (body.card) {
    return {
      step: 1,
      cardErrors: {
        number: joined(body.card.number),
        expiry: joined(body.card.exp_month) ?? joined(body.card.exp_year),
        cvc: joined(body.card.cvc),
      },
    };
  }

  return {
    step: 2,
    message:
      joined(body.non_field_errors) ?? body.detail ?? genericErrorMessage,
  };
}
