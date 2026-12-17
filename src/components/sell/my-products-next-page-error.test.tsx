import { screen } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { MyProducts } from "@/components/sell/my-products";
import type { MyProduct } from "@/lib/queries/my-products";
import { sessionStore } from "@/lib/session/session-store";
import { server } from "@/test/msw/server";
import { renderWithProviders } from "@/test/render";

const myProductsUrl = "http://localhost:8000/api/products/my-products/";

const product: MyProduct = {
  id: 31,
  title: "Road bike",
  description: "Aluminium frame.",
  price: "1200.00",
  quantity: 1,
  condition: "used",
  city: "Lahore",
  category: "sports-hobbies",
  status: "active",
  images: [],
  created_at: "2026-12-11T10:00:00Z",
  updated_at: "2026-12-11T10:00:00Z",
};

describe("MyProducts next page", () => {
  beforeEach(() => {
    sessionStore.setAuthenticated("access");
  });

  afterEach(() => {
    sessionStore.setAnonymous();
  });

  it("says so when showing more products fails", async () => {
    server.use(
      http.get(myProductsUrl, ({ request }) =>
        new URL(request.url).searchParams.get("page") === "2"
          ? HttpResponse.json({ detail: "Server error." }, { status: 500 })
          : HttpResponse.json({
              count: 2,
              next: `${myProductsUrl}?page=2`,
              results: [product],
            }),
      ),
    );

    const { user } = renderWithProviders(<MyProducts />);
    await user.click(await screen.findByRole("button", { name: "Show more" }));

    expect(
      await screen.findByText(
        "More products didn't load.",
        {},
        { timeout: 6000 },
      ),
    ).toBeInTheDocument();
  }, 10_000);
});
