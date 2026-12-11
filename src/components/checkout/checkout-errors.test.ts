import { describe, expect, it } from "vitest";

import { describeCheckoutFailure } from "@/components/checkout/checkout-errors";
import { ApiError } from "@/lib/api/api-error";

describe("describeCheckoutFailure", () => {
  it("sends a declined card back to the payment step", () => {
    expect(
      describeCheckoutFailure(
        new ApiError(400, { card: ["Your card was declined."] }),
      ),
    ).toEqual({ step: 1, message: "Your card was declined." });
  });

  it("puts card field errors on the card fields", () => {
    expect(
      describeCheckoutFailure(
        new ApiError(400, {
          card: { exp_year: ["This card has expired."] },
        }),
      ),
    ).toMatchObject({
      step: 1,
      cardErrors: { expiry: "This card has expired." },
    });
  });

  it("sends an address problem back to the address step", () => {
    expect(
      describeCheckoutFailure(new ApiError(400, { address: ["Invalid pk."] })),
    ).toEqual({ step: 0, message: "Invalid pk." });
  });

  it("keeps a price change on the review step and asks for a fresh cart", () => {
    expect(
      describeCheckoutFailure(
        new ApiError(409, {
          detail: "Prices changed. Please review your cart.",
        }),
      ),
    ).toEqual({
      step: 2,
      message: "Prices changed. Please review your cart.",
      cartChanged: true,
    });
  });

  it("shows non-field errors on the review step", () => {
    expect(
      describeCheckoutFailure(
        new ApiError(400, {
          non_field_errors: ["Your cart has nothing to check out."],
        }),
      ),
    ).toEqual({ step: 2, message: "Your cart has nothing to check out." });
  });
});
