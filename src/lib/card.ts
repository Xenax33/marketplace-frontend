import { z } from "zod";

import type { components } from "@/lib/api/schema";

export type CardDetails = components["schemas"]["CardRequest"];

const expiryPattern = /^(\d{1,2})\s*\/\s*(\d{2}|\d{4})$/;

export const cardFormSchema = z
  .object({
    number: z
      .string()
      .transform((value) => value.replace(/[\s-]/g, ""))
      .pipe(
        z
          .string()
          .regex(
            /^\d{13,19}$/,
            "Enter the card number, like 4242 4242 4242 4242.",
          ),
      ),
    expiry: z.string().trim(),
    cvc: z
      .string()
      .trim()
      .regex(/^\d{3,4}$/, "Enter the 3 or 4 digit code on the back."),
  })
  .transform(({ number, expiry, cvc }, context): CardDetails => {
    const match = expiryPattern.exec(expiry);
    const month = Number(match?.[1]);
    const year = Number(match?.[2]);

    if (!match || month < 1 || month > 12) {
      context.addIssue({
        code: "custom",
        message: "Enter the expiry as MM/YY, like 12/28.",
        path: ["expiry"],
      });
      return z.NEVER;
    }

    return {
      number,
      exp_month: month,
      exp_year: year < 100 ? 2000 + year : year,
      cvc,
    };
  });

export type CardFormInput = z.input<typeof cardFormSchema>;

export function lastFourDigits(card: CardDetails) {
  return card.number.slice(-4);
}
