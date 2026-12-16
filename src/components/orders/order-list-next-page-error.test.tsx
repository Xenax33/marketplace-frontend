import { screen } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { OrderList } from "@/components/orders/order-list";
import type { OrderSummary } from "@/lib/queries/orders";
import { sessionStore } from "@/lib/session/session-store";
import { server } from "@/test/msw/server";
import { renderWithProviders } from "@/test/render";

const ordersUrl = "http://localhost:8000/api/orders/";

const order: OrderSummary = {
  id: 41,
  status: "dispatched",
  total_amount: "350.00",
  buyer: { username: "saad", avatar: null },
  seller: { username: "ali", avatar: null },
  items: [
    {
      id: 1,
      product: 9,
      product_title: "Road bike",
      unit_price: "350.00",
      quantity: 1,
      subtotal: "350.00",
    },
  ],
  created_at: "2026-12-11T10:00:00Z",
};

describe("OrderList next page", () => {
  beforeEach(() => {
    sessionStore.setAuthenticated("access");
  });

  afterEach(() => {
    sessionStore.setAnonymous();
  });

  it("says so when showing more orders fails", async () => {
    server.use(
      http.get(ordersUrl, ({ request }) =>
        new URL(request.url).searchParams.get("page") === "2"
          ? HttpResponse.json({ detail: "Server error." }, { status: 500 })
          : HttpResponse.json({
              count: 2,
              next: `${ordersUrl}?page=2`,
              previous: null,
              results: [order],
            }),
      ),
    );

    const { user } = renderWithProviders(<OrderList role="buyer" />);
    await user.click(await screen.findByRole("button", { name: "Show more" }));

    expect(
      await screen.findByText(
        "More orders didn't load.",
        {},
        { timeout: 6000 },
      ),
    ).toBeInTheDocument();
  }, 10_000);
});
