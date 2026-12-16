import { parsePhoneNumberFromString } from "libphonenumber-js";
import { z } from "zod";

const defaultCountry = "PK";
const allowedCharacters = /^\+?[\d\s\-.()/]+$/;
const invalidNumberMessage =
  "Enter a valid phone number, like 0300 1234567 or +1 415 555 0123.";

export function toE164(input: string): string | null {
  if (!allowedCharacters.test(input)) {
    return null;
  }

  const phoneNumber = parsePhoneNumberFromString(input, defaultCountry);

  return phoneNumber?.isValid() ? phoneNumber.number : null;
}

function toE164OrIssue(value: string, context: z.RefinementCtx) {
  const e164 = toE164(value);

  if (!e164) {
    context.addIssue({ code: "custom", message: invalidNumberMessage });
    return z.NEVER;
  }

  return e164;
}

export const phoneNumberSchema = z
  .string()
  .trim()
  .min(1, "Enter your phone number.")
  .transform(toE164OrIssue);

export const optionalPhoneNumberSchema = z
  .string()
  .trim()
  .transform((value, context) =>
    value === "" ? "" : toE164OrIssue(value, context),
  );
