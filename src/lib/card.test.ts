import { describe, expect, it } from "vitest";

import { cardFormSchema } from "@/lib/card";

describe("cardFormSchema", () => {
  it.each([
    ["4242 4242 4242 4242", "12/28", { exp_month: 12, exp_year: 2028 }],
    ["4242-4242-4242-4242", "1/2030", { exp_month: 1, exp_year: 2030 }],
    ["4242424242424242", "07 / 29", { exp_month: 7, exp_year: 2029 }],
  ])("accepts %s expiring %s", (number, expiry, expected) => {
    expect(cardFormSchema.parse({ number, expiry, cvc: "123" })).toEqual({
      number: "4242424242424242",
      cvc: "123",
      ...expected,
    });
  });

  it.each([
    [{ number: "4242", expiry: "12/28", cvc: "123" }, "number"],
    [{ number: "4242424242424242", expiry: "13/28", cvc: "123" }, "expiry"],
    [{ number: "4242424242424242", expiry: "1228", cvc: "123" }, "expiry"],
    [{ number: "4242424242424242", expiry: "12/28", cvc: "12" }, "cvc"],
  ])("rejects %j on %s", (input, field) => {
    const result = cardFormSchema.safeParse(input);

    expect(result.error?.issues[0]?.path).toEqual([field]);
  });
});
