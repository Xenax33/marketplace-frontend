import { screen } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { beforeEach, describe, expect, it } from "vitest";

import { ProductDetailView } from "@/components/products/product-detail-view";
import type { ProductDetail } from "@/lib/queries/products";
import { server } from "@/test/msw/server";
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
    username: "saad",
    first_name: "Saad",
    last_name: "Akbar",
    bio: "",
    avatar: null,
    date_joined: "2026-01-15T10:00:00Z",
  },
  cover_image: "",
  is_wishlisted: false,
  created_at: "2026-12-10T12:00:00Z",
  description: "Aluminium frame.\nNew tyres.",
  quantity: 2,
  images: [],
};

function respondWith(detail: ProductDetail) {
  server.use(
    http.get("http://localhost:8000/api/products/9/", () =>
      HttpResponse.json(detail),
    ),
  );
}

describe("ProductDetailView", () => {
  beforeEach(() => {
    server.use(
      http.get("http://localhost:8000/api/products/categories/", () =>
        HttpResponse.json([
          { name: "Sports & Hobbies", slug: "sports-hobbies" },
        ]),
      ),
    );
  });

  it("shows the product with its category name and seller", async () => {
    respondWith(product);
    renderWithProviders(<ProductDetailView productId={9} />);

    expect(
      await screen.findByRole("heading", { level: 1, name: "Road bike" }),
    ).toBeInTheDocument();
    expect(screen.getAllByText("$350.00").length).toBeGreaterThan(0);
    expect(await screen.findByText("Sports & Hobbies")).toBeInTheDocument();
    expect(screen.getByText("2 available")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Saad Akbar/ })).toHaveAttribute(
      "href",
      "/users/saad",
    );
  });

  it("marks a sold-out product and hides the stock count", async () => {
    respondWith({ ...product, status: "sold_out", quantity: 0 });
    renderWithProviders(<ProductDetailView productId={9} />);

    expect(await screen.findByText("Sold out")).toBeInTheDocument();
    expect(screen.queryByText("0 available")).not.toBeInTheDocument();
  });
});
