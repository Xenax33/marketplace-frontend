import { screen } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { ProductDetailView } from "@/components/products/product-detail-view";
import { server } from "@/test/msw/server";
import { renderWithProviders } from "@/test/render";

const notFound = vi.fn<() => void>();

vi.mock("next/navigation", () => ({ notFound: () => notFound() }));

const productUrl = "http://localhost:8000/api/products/9/";

function respondWithStatus(status: number) {
  server.use(
    http.get(productUrl, () =>
      HttpResponse.json({ detail: "Failed." }, { status }),
    ),
    http.get("http://localhost:8000/api/products/categories/", () =>
      HttpResponse.json([]),
    ),
  );
}

describe("ProductDetailView load errors", () => {
  beforeEach(() => {
    notFound.mockClear();
  });

  it("lets the visitor retry when the product doesn't load", async () => {
    respondWithStatus(500);

    renderWithProviders(<ProductDetailView productId={9} />);

    expect(
      await screen.findByText(
        "This product didn't load.",
        {},
        { timeout: 6000 },
      ),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Try again" })).toBeVisible();
    expect(notFound).not.toHaveBeenCalled();
  }, 10_000);

  it("shows the not found page when the product is gone", async () => {
    respondWithStatus(404);

    renderWithProviders(<ProductDetailView productId={9} />);

    await vi.waitFor(() => expect(notFound).toHaveBeenCalled());
  });
});
