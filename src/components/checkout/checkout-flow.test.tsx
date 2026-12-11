import { screen, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { CheckoutFlow } from "@/components/checkout/checkout-flow";
import type { Cart } from "@/lib/queries/cart";
import { sessionStore } from "@/lib/session/session-store";
import { server } from "@/test/msw/server";
import { renderWithProviders } from "@/test/render";

const backend = "http://localhost:8000";

const cart: Cart = {
  sellers: [
    {
      seller: { username: "ali", avatar: null },
      items: [
        {
          id: 1,
          quantity: 2,
          subtotal: "700.00",
          is_available: true,
          unavailable_reason: null,
          listing: {
            id: 9,
            title: "Road bike",
            price: "350.00",
            status: "active",
            cover_image: "",
            available_quantity: 3,
          },
        },
      ],
      subtotal: "700.00",
    },
  ],
  total: "700.00",
  item_count: 2,
};

const order = {
  id: 41,
  status: "pending",
  total_amount: "700.00",
  buyer: { username: "saad", avatar: null },
  seller: { username: "ali", avatar: null },
  items: [],
  created_at: "2026-12-11T10:00:00Z",
  shipping_address: {},
  payment: {},
  status_history: [],
};

async function reachReview(
  user: ReturnType<typeof renderWithProviders>["user"],
) {
  await user.click(
    await screen.findByRole("button", { name: "Continue to payment" }),
  );
}

describe("CheckoutFlow", () => {
  let checkoutBody: unknown;

  beforeEach(() => {
    checkoutBody = null;
    sessionStore.setAuthenticated("access");
    server.use(
      http.get(`${backend}/api/cart/`, () => HttpResponse.json(cart)),
      http.get(`${backend}/api/addresses/`, () =>
        HttpResponse.json({
          count: 1,
          next: null,
          results: [
            {
              id: 7,
              full_name: "Saad Akbar",
              phone_number: "+923001234567",
              line1: "House 12",
              city: "Lahore",
              country: "PK",
              is_default: true,
            },
          ],
        }),
      ),
    );
  });

  afterEach(() => {
    sessionStore.setAnonymous();
  });

  it("places a cash-on-delivery order to the default address", async () => {
    server.use(
      http.post(`${backend}/api/checkout/`, async ({ request }) => {
        checkoutBody = await request.json();
        return HttpResponse.json({ orders: [order] }, { status: 201 });
      }),
    );
    const { user } = renderWithProviders(<CheckoutFlow />);

    expect(
      await screen.findByRole("radio", { name: /Saad Akbar/ }),
    ).toBeChecked();
    await reachReview(user);
    await user.click(screen.getByRole("button", { name: "Review order" }));
    await user.click(screen.getByRole("button", { name: "Place order" }));

    expect(
      await screen.findByRole("heading", { name: "Order placed" }),
    ).toBeInTheDocument();
    expect(checkoutBody).toEqual({
      address: 7,
      payment_method: "cod",
      expected_total: "700.00",
    });
    expect(
      screen.getByRole("link", { name: /Order 41 from @ali/ }),
    ).toHaveAttribute("href", "/orders/41");
  });

  it("sends a declined card back to the payment step", async () => {
    server.use(
      http.post(`${backend}/api/checkout/`, async ({ request }) => {
        checkoutBody = await request.json();
        return HttpResponse.json(
          { card: ["Your card was declined."] },
          { status: 400 },
        );
      }),
    );
    const { user } = renderWithProviders(<CheckoutFlow />);

    await reachReview(user);
    await user.click(screen.getByRole("radio", { name: "Card" }));
    await user.type(
      screen.getByLabelText("Card number"),
      "4000 0000 0000 0002",
    );
    await user.type(screen.getByLabelText("Expiry (MM/YY)"), "12/28");
    await user.type(screen.getByLabelText("CVC"), "123");
    await user.click(screen.getByRole("button", { name: "Review order" }));
    expect(screen.getByText("Card ending in 0002")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Place order" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Your card was declined.",
    );
    expect(screen.getByLabelText("Card number")).toHaveValue(
      "4000000000000002",
    );
    expect(checkoutBody).toMatchObject({
      payment_method: "card",
      card: { number: "4000000000000002", exp_month: 12, exp_year: 2028 },
    });
  });

  it("refreshes the cart and stays on review when prices changed", async () => {
    let cartRequests = 0;
    server.use(
      http.get(`${backend}/api/cart/`, () => {
        cartRequests += 1;
        return HttpResponse.json(
          cartRequests === 1 ? cart : { ...cart, total: "720.00" },
        );
      }),
      http.post(`${backend}/api/checkout/`, () =>
        HttpResponse.json(
          { detail: "Prices changed. Please review your cart." },
          { status: 409 },
        ),
      ),
    );
    const { user } = renderWithProviders(<CheckoutFlow />);

    await reachReview(user);
    await user.click(screen.getByRole("button", { name: "Review order" }));
    await user.click(screen.getByRole("button", { name: "Place order" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Prices changed. Please review your cart.",
    );
    await waitFor(() =>
      expect(screen.getByText("$720.00")).toBeInTheDocument(),
    );
  });
});
