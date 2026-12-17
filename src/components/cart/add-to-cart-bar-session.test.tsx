import { act, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { AddToCartBar } from "@/components/cart/add-to-cart-bar";
import type { ProductDetail } from "@/lib/queries/products";
import { sessionStore } from "@/lib/session/session-store";
import { renderWithProviders } from "@/test/render";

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

describe("AddToCartBar while the session is being checked", () => {
  it("shows a disabled Add to cart instead of a log in link", () => {
    expect(sessionStore.getStatus()).toBe("unknown");

    renderWithProviders(<AddToCartBar product={product} />);

    expect(screen.getByRole("button", { name: "Add to cart" })).toBeDisabled();
    expect(
      screen.queryByRole("link", { name: "Log in to buy" }),
    ).not.toBeInTheDocument();
  });

  it.each([
    ["anonymous", () => sessionStore.setAnonymous()],
    ["signed out", () => sessionStore.setSignedOut()],
  ])("offers to log in when the visitor is %s", (_, setStatus) => {
    renderWithProviders(<AddToCartBar product={product} />);

    act(setStatus);

    expect(screen.getByRole("link", { name: "Log in to buy" })).toHaveAttribute(
      "href",
      "/login?next=%2Fproducts%2F9",
    );
  });
});
