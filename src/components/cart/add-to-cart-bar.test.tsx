import { screen, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { AddToCartBar } from "@/components/cart/add-to-cart-bar";
import type { ProductDetail } from "@/lib/queries/products";
import { sessionStore } from "@/lib/session/session-store";
import { server } from "@/test/msw/server";
import { renderWithProviders } from "@/test/render";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));

const backend = "http://localhost:8000";

const product: ProductDetail = {
  id: 9,
  title: "Road bike",
  price: "350.00",
  city: "Lahore",
  condition: "used",
  status: "active",
  category: "sports-hobbies",
  seller: {
    username: "ali",
    first_name: "",
    last_name: "",
    bio: "",
    avatar: null,
    date_joined: "2026-01-15T10:00:00Z",
  },
  cover_image: "",
  is_wishlisted: false,
  created_at: "2026-12-10T12:00:00Z",
  description: "Aluminium frame.",
  quantity: 2,
  images: [],
};

function signedInAs(username: string) {
  sessionStore.setAuthenticated("access");
  server.use(
    http.get(`${backend}/api/users/me/`, () =>
      HttpResponse.json({
        phone_number: "+923001234567",
        username,
        date_joined: "2026-01-01T00:00:00Z",
      }),
    ),
    http.get(`${backend}/api/cart/`, () =>
      HttpResponse.json({ sellers: [], total: "0.00", item_count: 0 }),
    ),
  );
}

describe("AddToCartBar", () => {
  beforeEach(() => {
    sessionStore.setAnonymous();
  });

  afterEach(() => {
    sessionStore.setAnonymous();
  });

  it("asks logged-out visitors to log in and come back", () => {
    renderWithProviders(<AddToCartBar product={product} />);

    expect(screen.getByRole("link", { name: "Log in to buy" })).toHaveAttribute(
      "href",
      "/login?next=%2Fproducts%2F9",
    );
  });

  it("adds the product and confirms it", async () => {
    signedInAs("saad");
    let addedBody: unknown = null;
    server.use(
      http.post(`${backend}/api/cart/items/`, async ({ request }) => {
        addedBody = await request.json();
        return HttpResponse.json(
          { id: 1, product: 9, quantity: 1 },
          { status: 201 },
        );
      }),
    );
    const { user } = renderWithProviders(<AddToCartBar product={product} />);

    await user.click(screen.getByRole("button", { name: "Add to cart" }));

    expect(await screen.findByRole("status")).toHaveTextContent(
      "Added to your cart.",
    );
    expect(addedBody).toEqual({ product: 9, quantity: 1 });
  });

  it("shows the API's reason when the item can't be added", async () => {
    signedInAs("saad");
    server.use(
      http.post(`${backend}/api/cart/items/`, () =>
        HttpResponse.json(
          { quantity: ["Only 2 available (2 already in your cart)."] },
          { status: 400 },
        ),
      ),
    );
    const { user } = renderWithProviders(<AddToCartBar product={product} />);

    await user.click(screen.getByRole("button", { name: "Add to cart" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Only 2 available (2 already in your cart).",
    );
  });

  it("offers editing instead of buying on your own product", async () => {
    signedInAs("ali");
    renderWithProviders(<AddToCartBar product={product} />);

    expect(
      await screen.findByRole("link", { name: "Edit your product" }),
    ).toHaveAttribute("href", "/my-products/9/edit");
  });

  it("can't add a sold-out product", async () => {
    signedInAs("saad");
    renderWithProviders(
      <AddToCartBar product={{ ...product, status: "sold_out" }} />,
    );

    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Sold out" })).toBeDisabled(),
    );
  });
});
