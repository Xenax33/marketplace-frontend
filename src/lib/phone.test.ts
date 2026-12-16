import { describe, expect, it } from "vitest";

import {
  optionalPhoneNumberSchema,
  phoneNumberSchema,
  toE164,
} from "@/lib/phone";

describe("toE164", () => {
  it.each([
    ["0300-1234567", "+923001234567"],
    ["0300 123 4567", "+923001234567"],
    ["+92 300 1234567", "+923001234567"],
    ["+1 (415) 555-0123", "+14155550123"],
  ])("normalises %s to %s", (input, expected) => {
    expect(toE164(input)).toBe(expected);
  });

  it("rejects something that isn't a phone number", () => {
    expect(toE164("12345")).toBeNull();
  });

  it.each(["0300-CALL-NOW", "+92 300 1234567 ext. 5", "+92 300 1234567#5"])(
    "rejects %s instead of converting it",
    (input) => {
      expect(toE164(input)).toBeNull();
    },
  );
});

describe("phoneNumberSchema", () => {
  it("asks for a number when the field is empty", () => {
    const result = phoneNumberSchema.safeParse("   ");

    expect(result.error?.issues[0]?.message).toBe("Enter your phone number.");
  });
});

describe("optionalPhoneNumberSchema", () => {
  it("keeps an empty value so the number can be cleared", () => {
    expect(optionalPhoneNumberSchema.parse("  ")).toBe("");
  });

  it("normalises a number", () => {
    expect(optionalPhoneNumberSchema.parse("0300 1234567")).toBe(
      "+923001234567",
    );
  });

  it("rejects an invalid number", () => {
    expect(optionalPhoneNumberSchema.safeParse("12345").success).toBe(false);
  });
});
