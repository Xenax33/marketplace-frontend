import { screen } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";

import { ProductFeed } from "@/components/products/product-feed";
import type { ProductSummary } from "@/lib/queries/products";
import { nextPageNumber } from "@/lib/queries/products";
import { server } from "@/test/msw/server";
import { renderWithProviders } from "@/test/render";

const productsUrl = "http://localhost:8000/api/products/";

function product(id: number, title: string): ProductSummary {
  return {
    id,
    title,
    price: "120.00",
    city: "Lahore",
    condition: "used",
    status: "active",
    category: "electronics",
    seller: { username: "saad", avatar: null },
    cover_image: "",
    is_wishlisted: false,
    created_at: "2026-12-10T12:00:00Z",
  };
}

describe("nextPageNumber", () => {
  it("reads the page number from the API's next link", () => {
    expect(nextPageNumber("http://localhost:8000/api/products/?page=3")).toBe(
      3,
    );
  });

  it("has no next page when the link is missing", () => {
    expect(nextPageNumber(null)).toBeUndefined();
  });
});

describe("ProductFeed", () => {
  it("shows a card per product with its price and link", async () => {
    server.use(
      http.get(productsUrl, () =>
        HttpResponse.json({
          count: 1,
          next: null,
          results: [product(4, "Road bike")],
        }),
      ),
    );
    renderWithProviders(<ProductFeed />);

    const card = await screen.findByRole("link", { name: /Road bike/ });
    expect(card).toHaveAttribute("href", "/products/4");
    expect(card).toHaveTextContent("$120.00");
  });

  it("loads the next page when asked", async () => {
    server.use(
      http.get(productsUrl, ({ request }) => {
        const page = new URL(request.url).searchParams.get("page");
        return page === "2"
          ? HttpResponse.json({
              count: 2,
              next: null,
              results: [product(2, "Desk lamp")],
            })
          : HttpResponse.json({
              count: 2,
              next: `${productsUrl}?page=2`,
              results: [product(1, "Road bike")],
            });
      }),
    );
    const { user } = renderWithProviders(<ProductFeed />);

    await user.click(
      await screen.findByRole("button", { name: "Show more products" }),
    );

    expect(
      await screen.findByRole("link", { name: /Desk lamp/ }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Road bike/ })).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Show more products" }),
    ).not.toBeInTheDocument();
  });

  it("passes filters to the API", async () => {
    let requestedSeller: string | null = null;
    server.use(
      http.get(productsUrl, ({ request }) => {
        requestedSeller = new URL(request.url).searchParams.get("seller");
        return HttpResponse.json({ count: 0, next: null, results: [] });
      }),
    );
    renderWithProviders(
      <ProductFeed
        filters={{ seller: "saad" }}
        emptyMessage="No active products right now."
      />,
    );

    expect(
      await screen.findByText("No active products right now."),
    ).toBeInTheDocument();
    expect(requestedSeller).toBe("saad");
  });
});
