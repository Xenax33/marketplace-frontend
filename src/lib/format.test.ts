import { describe, expect, it } from "vitest";

import { formatPrice, formatRelativeTime } from "@/lib/format";

describe("formatPrice", () => {
  it.each([
    ["899.00", "$899.00"],
    ["1250.5", "$1,250.50"],
    ["0.99", "$0.99"],
  ])("formats %s as %s", (price, expected) => {
    expect(formatPrice(price)).toBe(expected);
  });
});

describe("formatRelativeTime", () => {
  const now = new Date("2026-12-11T12:00:00Z").getTime();

  it.each([
    ["2026-12-11T11:59:40Z", "just now"],
    ["2026-12-11T11:55:00Z", "5 minutes ago"],
    ["2026-12-11T09:00:00Z", "3 hours ago"],
    ["2026-12-10T12:00:00Z", "yesterday"],
    ["2026-11-27T12:00:00Z", "2 weeks ago"],
    ["2025-12-01T12:00:00Z", "last year"],
  ])("describes %s as %s", (isoDate, expected) => {
    expect(formatRelativeTime(isoDate, now)).toBe(expected);
  });
});
