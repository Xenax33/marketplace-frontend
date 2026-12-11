import { describe, expect, it } from "vitest";

import { phoneNumberSchema, toE164 } from "@/lib/phone";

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
});

describe("phoneNumberSchema", () => {
  it("asks for a number when the field is empty", () => {
    const result = phoneNumberSchema.safeParse("   ");

    expect(result.error?.issues[0]?.message).toBe("Enter your phone number.");
  });
});
