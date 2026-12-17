import { screen } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { OrderList } from "@/components/orders/order-list";
import { sessionStore } from "@/lib/session/session-store";
import { server } from "@/test/msw/server";
import { renderWithProviders } from "@/test/render";

const backend = "http://localhost:8000";

const summary = {
  id: 41,
  status: "dispatched",
  total_amount: "720.00",
  buyer: { username: "saad", avatar: null },
  seller: { username: "ali", avatar: null },
  items: [
    {
      id: 1,
      product: 9,
      product_title: "Road bike",
      unit_price: "350.00",
      quantity: 2,
      subtotal: "700.00",
    },
    {
      id: 2,
      product: 10,
      product_title: "Bell",
      unit_price: "20.00",
      quantity: 1,
      subtotal: "20.00",
    },
  ],
  created_at: "2026-12-11T10:00:00Z",
};

describe("OrderList", () => {
  beforeEach(() => {
    sessionStore.setAuthenticated("access");
  });

  afterEach(() => {
    sessionStore.setAnonymous();
  });

  it("lists purchases with seller, items, status and a link", async () => {
    server.use(
      http.get(`${backend}/api/orders/`, () =>
        HttpResponse.json({ count: 1, next: null, results: [summary] }),
      ),
    );
    renderWithProviders(<OrderList role="buyer" />);

    const link = await screen.findByRole("link", { name: /Order 41/ });
    expect(link).toHaveAttribute("href", "/orders/41");
    expect(link).toHaveTextContent("Road bike × 2 and 1 more");
    expect(link).toHaveTextContent("Dispatched");
    expect(link).toHaveTextContent("From @ali");
  });

  it("lists sales from the sales endpoint with the buyer's name", async () => {
    server.use(
      http.get(`${backend}/api/orders/sales/`, () =>
        HttpResponse.json({ count: 1, next: null, results: [summary] }),
      ),
    );
    renderWithProviders(<OrderList role="seller" />);

    const link = await screen.findByRole("link", { name: /Order 41/ });
    expect(link).toHaveAttribute("href", "/sales/41");
    expect(link).toHaveTextContent("To @saad");
  });
});
