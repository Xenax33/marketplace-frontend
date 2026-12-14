import { describe, expect, it } from "vitest";

import { priceSchema } from "@/lib/price";

describe("priceSchema", () => {
  it.each([
    ["1200", "1200.00"],
    ["1,200", "1200.00"],
    ["$1,250.5", "1250.50"],
    [" 99.99 ", "99.99"],
  ])("normalises %s to %s", (input, expected) => {
    expect(priceSchema.parse(input)).toBe(expected);
  });

  it.each([
    ["", "Enter a price."],
    ["abc", "Enter a price like 1200 or 1,200.50."],
    ["12.345", "Enter a price like 1200 or 1,200.50."],
    ["0", "Price must be greater than 0."],
    ["100000000", "Price must be below $100,000,000."],
  ])("rejects %j", (input, message) => {
    expect(priceSchema.safeParse(input).error?.issues[0]?.message).toBe(
      message,
    );
  });
});
