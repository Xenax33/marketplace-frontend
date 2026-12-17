import { screen, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ProductFeed } from "@/components/products/product-feed";
import type { ProductSummary } from "@/lib/queries/products";
import { IntersectionObserverStub } from "@/test/intersection-observer-stub";
import { server } from "@/test/msw/server";
import { renderWithProviders } from "@/test/render";

const productsUrl = "http://localhost:8000/api/products/";

class VisibleIntersectionObserver implements IntersectionObserver {
  readonly root = null;
  readonly rootMargin = "0px";
  readonly scrollMargin = "0px";
  readonly thresholds = [0];

  constructor(private readonly callback: IntersectionObserverCallback) {}

  observe(target: Element) {
    queueMicrotask(() => {
      const rect = target.getBoundingClientRect();
      this.callback(
        [
          {
            boundingClientRect: rect,
            intersectionRatio: 1,
            intersectionRect: rect,
            isIntersecting: true,
            rootBounds: null,
            target,
            time: 0,
          },
        ],
        this,
      );
    });
  }

  unobserve() {}

  disconnect() {}

  takeRecords(): IntersectionObserverEntry[] {
    return [];
  }
}

const product: ProductSummary = {
  id: 4,
  title: "Road bike",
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

describe("ProductFeed next page", () => {
  beforeEach(() => {
    vi.stubGlobal("IntersectionObserver", VisibleIntersectionObserver);
  });

  afterEach(() => {
    vi.stubGlobal("IntersectionObserver", IntersectionObserverStub);
  });

  it("stops loading automatically and says so when the next page fails", async () => {
    let nextPageRequests = 0;
    server.use(
      http.get(productsUrl, ({ request }) => {
        if (new URL(request.url).searchParams.get("page") === "2") {
          nextPageRequests += 1;
          return HttpResponse.json(
            { detail: "Server error." },
            { status: 500 },
          );
        }

        return HttpResponse.json({
          count: 2,
          next: `${productsUrl}?page=2`,
          results: [product],
        });
      }),
    );

    renderWithProviders(<ProductFeed />);

    expect(
      await screen.findByText(
        "More products didn't load.",
        {},
        { timeout: 6000 },
      ),
    ).toBeInTheDocument();
    const requestsWhenShown = nextPageRequests;

    await new Promise((resolve) => setTimeout(resolve, 1500));

    expect(nextPageRequests).toBe(requestsWhenShown);
    await waitFor(() =>
      expect(
        screen.getByRole("button", { name: "Show more products" }),
      ).toBeEnabled(),
    );
  }, 12_000);
});
