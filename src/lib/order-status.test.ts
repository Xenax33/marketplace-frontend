import { describe, expect, it } from "vitest";

import { nextStatuses } from "@/lib/order-status";

describe("nextStatuses", () => {
  it.each([
    ["pending", ["confirmed", "cancelled"]],
    ["confirmed", ["dispatched", "cancelled"]],
    ["dispatched", ["delivered"]],
    ["delivered", []],
    ["cancelled", []],
  ] as const)("lets the seller move a %s order to %j", (status, expected) => {
    expect(nextStatuses("seller", status)).toEqual(expected);
  });

  it.each([
    ["pending", ["cancelled"]],
    ["confirmed", []],
    ["dispatched", []],
    ["delivered", []],
  ] as const)("lets the buyer move a %s order to %j", (status, expected) => {
    expect(nextStatuses("buyer", status)).toEqual(expected);
  });
});
