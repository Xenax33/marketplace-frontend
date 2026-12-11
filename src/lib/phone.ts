import { parsePhoneNumberFromString } from "libphonenumber-js";
import { z } from "zod";

const defaultCountry = "PK";

export function toE164(input: string): string | null {
  const phoneNumber = parsePhoneNumberFromString(input, defaultCountry);

  return phoneNumber?.isValid() ? phoneNumber.number : null;
}

export const phoneNumberSchema = z
  .string()
  .trim()
  .min(1, "Enter your phone number.")
  .transform((value, context) => {
    const e164 = toE164(value);

    if (!e164) {
      context.addIssue({
        code: "custom",
        message:
          "Enter a valid phone number, like 0300 1234567 or +1 415 555 0123.",
      });
      return z.NEVER;
    }

    return e164;
  });
