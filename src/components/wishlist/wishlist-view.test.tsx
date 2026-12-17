import { screen, waitFor } from "@testing-library/react";
import { delay, http, HttpResponse } from "msw";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { WishlistView } from "@/components/wishlist/wishlist-view";
import type { WishlistItem } from "@/lib/queries/wishlist";
import { sessionStore } from "@/lib/session/session-store";
import { server } from "@/test/msw/server";
import { renderWithProviders } from "@/test/render";

const wishlistUrl = "http://localhost:8000/api/wishlist/";

function item(
  id: number,
  title: string,
  overrides: Partial<WishlistItem> = {},
): WishlistItem {
  return {
    product: {
      id,
      title,
      price: "350.00",
      status: "active",
      cover_image: null,
      seller: { username: "ali", avatar: null },
    },
    is_available: true,
    unavailable_reason: null,
    created_at: "2026-12-10T12:00:00Z",
    ...overrides,
  };
}

function page(results: WishlistItem[]) {
  return { count: results.length, next: null, previous: null, results };
}

describe("WishlistView", () => {
  beforeEach(() => {
    sessionStore.setAuthenticated("access");
  });

  afterEach(() => {
    sessionStore.setAnonymous();
  });

  it("lists saved products and marks unavailable ones with the reason", async () => {
    server.use(
      http.get(wishlistUrl, () =>
        HttpResponse.json(
          page([
            item(9, "Road bike"),
            item(10, "Desk lamp", {
              is_available: false,
              unavailable_reason: "sold_out",
            }),
          ]),
        ),
      ),
    );

    renderWithProviders(<WishlistView />);

    expect(
      await screen.findByRole("link", { name: "Road bike" }),
    ).toHaveAttribute("href", "/products/9");
    expect(screen.getByText("Sold out")).toBeInTheDocument();
  });

  it("removes a product from the list", async () => {
    let saved = [item(9, "Road bike")];
    server.use(
      http.get(wishlistUrl, () => HttpResponse.json(page(saved))),
      http.delete(`${wishlistUrl}9/`, () => {
        saved = [];
        return new HttpResponse(null, { status: 204 });
      }),
    );
    const { user } = renderWithProviders(<WishlistView />);

    await user.click(
      await screen.findByRole("button", {
        name: "Remove Road bike from wishlist",
      }),
    );

    await waitFor(() =>
      expect(
        screen.getByRole("heading", { name: "Nothing saved yet" }),
      ).toBeInTheDocument(),
    );
  });

  it("invites the user to browse when nothing is saved", async () => {
    server.use(http.get(wishlistUrl, () => HttpResponse.json(page([]))));

    renderWithProviders(<WishlistView />);

    expect(
      await screen.findByRole("link", { name: "Browse products" }),
    ).toHaveAttribute("href", "/");
  });

  it("lets the user retry when the wishlist doesn't load", async () => {
    server.use(
      http.get(wishlistUrl, () =>
        HttpResponse.json({ detail: "Server error." }, { status: 500 }),
      ),
    );

    renderWithProviders(<WishlistView />);

    expect(
      await screen.findByText(
        "Your wishlist didn't load.",
        {},
        { timeout: 6000 },
      ),
    ).toBeInTheDocument();
  }, 10_000);

  it("doesn't link a product that's no longer available", async () => {
    server.use(
      http.get(wishlistUrl, () =>
        HttpResponse.json(
          page([
            item(11, "Old camera", {
              is_available: false,
              unavailable_reason: "unavailable",
            }),
          ]),
        ),
      ),
    );

    renderWithProviders(<WishlistView />);

    expect(
      await screen.findByRole("heading", { name: "Old camera" }),
    ).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Old camera" })).toBeNull();
    expect(screen.getByText("No longer available")).toBeInTheDocument();
  });

  it("keeps each row's removal separate and reports a failure on that row", async () => {
    server.use(
      http.get(wishlistUrl, () =>
        HttpResponse.json(page([item(9, "Road bike"), item(10, "Desk lamp")])),
      ),
      http.delete(`${wishlistUrl}9/`, async () => {
        await delay(100);
        return HttpResponse.json({ detail: "Server error." }, { status: 500 });
      }),
      http.delete(
        `${wishlistUrl}10/`,
        () => new HttpResponse(null, { status: 204 }),
      ),
    );
    const { user } = renderWithProviders(<WishlistView />);

    const removeBike = await screen.findByRole("button", {
      name: "Remove Road bike from wishlist",
    });
    await user.click(removeBike);
    await user.click(
      screen.getByRole("button", { name: "Remove Desk lamp from wishlist" }),
    );

    expect(removeBike).toBeDisabled();
    expect(
      await screen.findByText("Something went wrong. Try again."),
    ).toBeInTheDocument();
  });
});
