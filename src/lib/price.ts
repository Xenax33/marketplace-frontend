import { z } from "zod";

const maxPrice = 100_000_000;

export const priceSchema = z
  .string()
  .trim()
  .min(1, "Enter a price.")
  .transform((value, context) => {
    const normalized = value.replace(/[\s,$]/g, "");

    if (!/^\d+(\.\d{1,2})?$/.test(normalized)) {
      context.addIssue({
        code: "custom",
        message: "Enter a price like 1200 or 1,200.50.",
      });
      return z.NEVER;
    }

    const amount = Number(normalized);

    if (amount <= 0) {
      context.addIssue({
        code: "custom",
        message: "Price must be greater than 0.",
      });
      return z.NEVER;
    }

    if (amount >= maxPrice) {
      context.addIssue({
        code: "custom",
        message: "Price must be below $100,000,000.",
      });
      return z.NEVER;
    }

    return amount.toFixed(2);
  });
