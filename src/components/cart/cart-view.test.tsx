import { screen, waitFor, within } from "@testing-library/react";
import { delay, http, HttpResponse } from "msw";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { CartView } from "@/components/cart/cart-view";
import type { Cart, CartItem } from "@/lib/queries/cart";
import { sessionStore } from "@/lib/session/session-store";
import { server } from "@/test/msw/server";
import { renderWithProviders } from "@/test/render";

const cartUrl = "http://localhost:8000/api/cart/";

function cartItem(overrides: Partial<CartItem> & { id: number }): CartItem {
  return {
    quantity: 1,
    subtotal: "100.00",
    is_available: true,
    unavailable_reason: null,
    listing: {
      id: overrides.id + 100,
      title: `Item ${overrides.id}`,
      price: "100.00",
      status: "active",
      cover_image: "",
      available_quantity: 5,
    },
    ...overrides,
  };
}

const cart: Cart = {
  sellers: [
    {
      seller: { username: "ali", avatar: null },
      items: [cartItem({ id: 1 })],
      subtotal: "100.00",
    },
    {
      seller: { username: "sara", avatar: null },
      items: [
        cartItem({
          id: 2,
          quantity: 4,
          is_available: false,
          unavailable_reason: "not_enough_stock",
          listing: {
            id: 102,
            title: "Desk lamp",
            price: "20.00",
            status: "active",
            cover_image: "",
            available_quantity: 2,
          },
        }),
      ],
      subtotal: "0.00",
    },
  ],
  total: "100.00",
  item_count: 5,
};

describe("CartView", () => {
  beforeEach(() => {
    sessionStore.setAuthenticated("access");
    server.use(http.get(cartUrl, () => HttpResponse.json(cart)));
  });

  afterEach(() => {
    sessionStore.setAnonymous();
  });

  it("groups items by seller and explains separate orders", async () => {
    renderWithProviders(<CartView />);

    expect(await screen.findByText("Sold by @ali")).toBeInTheDocument();
    expect(screen.getByText("Sold by @sara")).toBeInTheDocument();
    expect(
      screen.getByText("Items from 2 sellers ship separately, as 2 orders."),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Checkout" })).toHaveAttribute(
      "href",
      "/checkout",
    );
  });

  it("explains an item with too little stock and offers the fix", async () => {
    let patchBody: unknown = null;
    server.use(
      http.patch(`${cartUrl}items/2/`, async ({ request }) => {
        patchBody = await request.json();
        return HttpResponse.json({});
      }),
    );
    const { user } = renderWithProviders(<CartView />);

    expect(await screen.findByText("Only 2 left")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Change to 2" }));

    await waitFor(() => expect(patchBody).toEqual({ quantity: 2 }));
  });

  it("updates the quantity at once, before the server answers", async () => {
    server.use(
      http.patch(`${cartUrl}items/1/`, async () => {
        await delay("infinite");
        return HttpResponse.json({});
      }),
    );
    const { user } = renderWithProviders(<CartView />);

    const stepper = await screen.findByRole("group", {
      name: "Quantity of Item 1",
    });
    await user.click(
      within(stepper).getByRole("button", {
        name: "Increase quantity of Item 1",
      }),
    );

    expect(within(stepper).getByText("2")).toBeInTheDocument();
  });

  it("puts the quantity back when the server refuses", async () => {
    server.use(
      http.patch(`${cartUrl}items/1/`, () =>
        HttpResponse.json({ quantity: ["Only 1 available."] }, { status: 400 }),
      ),
    );
    const { user } = renderWithProviders(<CartView />);

    const stepper = await screen.findByRole("group", {
      name: "Quantity of Item 1",
    });
    await user.click(
      within(stepper).getByRole("button", {
        name: "Increase quantity of Item 1",
      }),
    );

    await waitFor(() =>
      expect(within(stepper).getByText("1")).toBeInTheDocument(),
    );
  });

  it("shows an empty cart with a way to keep shopping", async () => {
    server.use(
      http.get(cartUrl, () =>
        HttpResponse.json({ sellers: [], total: "0.00", item_count: 0 }),
      ),
    );
    renderWithProviders(<CartView />);

    expect(await screen.findByText("Your cart is empty")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Browse listings" }),
    ).toBeInTheDocument();
  });
});
