import { screen } from "@testing-library/react";
import { delay, http, HttpResponse } from "msw";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { EditProductForm } from "@/components/sell/edit-product-form";
import type { MyProduct } from "@/lib/queries/my-products";
import { sessionStore } from "@/lib/session/session-store";
import { server } from "@/test/msw/server";
import { renderWithProviders } from "@/test/render";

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

describe("EditProductForm category", () => {
  beforeEach(() => {
    sessionStore.setAuthenticated("access");
  });

  afterEach(() => {
    sessionStore.setAnonymous();
  });

  it("shows the product's category once the categories arrive", async () => {
    server.use(
      http.get("http://localhost:8000/api/products/categories/", async () => {
        await delay(50);
        return HttpResponse.json([
          { name: "Electronics", slug: "electronics" },
          { name: "Sports & Hobbies", slug: "sports-hobbies" },
        ]);
      }),
    );

    renderWithProviders(<EditProductForm product={product} />);

    expect(
      await screen.findByRole("option", { name: "Sports & Hobbies" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("combobox", { name: "Category" }),
    ).toHaveDisplayValue("Sports & Hobbies");
  });
});
