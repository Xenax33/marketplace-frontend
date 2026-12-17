import { describe, expect, it } from "vitest";

import { notificationHref } from "@/lib/notification-target";
import type { Notification } from "@/lib/queries/notifications";

function notification(
  overrides: Pick<Notification, "notification_type"> & Partial<Notification>,
): Notification {
  return {
    id: 1,
    message: "",
    order: 41,
    conversation: 4,
    product: 9,
    is_read: false,
    created_at: "2026-12-11T10:00:00Z",
    ...overrides,
  };
}

describe("notificationHref", () => {
  it.each([
    ["new_order", "/sales/41"],
    ["order_cancelled_by_buyer", "/sales/41"],
    ["new_review", "/sales/41"],
    ["order_status_changed", "/orders/41"],
    ["new_message", "/chats/4"],
    ["wishlist_back_in_stock", "/products/9"],
    ["wishlist_price_drop", "/products/9"],
  ] as const)("sends %s to %s", (notification_type, expected) => {
    expect(notificationHref(notification({ notification_type }))).toBe(
      expected,
    );
  });

  it("has nowhere to go when the order is missing", () => {
    expect(
      notificationHref(
        notification({ notification_type: "new_order", order: null }),
      ),
    ).toBeNull();
  });

  it("has nowhere to go when a wishlist product is gone", () => {
    expect(
      notificationHref(
        notification({
          notification_type: "wishlist_price_drop",
          product: null,
        }),
      ),
    ).toBeNull();
  });
});
