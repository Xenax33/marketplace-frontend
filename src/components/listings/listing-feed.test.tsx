import { screen } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";

import { ListingFeed } from "@/components/listings/listing-feed";
import type { ListingSummary } from "@/lib/queries/listings";
import { nextPageNumber } from "@/lib/queries/listings";
import { server } from "@/test/msw/server";
import { renderWithProviders } from "@/test/render";

const listingsUrl = "http://localhost:8000/api/listings/";

function listing(id: number, title: string): ListingSummary {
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
    created_at: "2026-12-10T12:00:00Z",
  };
}

describe("nextPageNumber", () => {
  it("reads the page number from the API's next link", () => {
    expect(nextPageNumber("http://localhost:8000/api/listings/?page=3")).toBe(
      3,
    );
  });

  it("has no next page when the link is missing", () => {
    expect(nextPageNumber(null)).toBeUndefined();
  });
});

describe("ListingFeed", () => {
  it("shows a card per listing with its price and link", async () => {
    server.use(
      http.get(listingsUrl, () =>
        HttpResponse.json({
          count: 1,
          next: null,
          results: [listing(4, "Road bike")],
        }),
      ),
    );
    renderWithProviders(<ListingFeed />);

    const card = await screen.findByRole("link", { name: /Road bike/ });
    expect(card).toHaveAttribute("href", "/listings/4");
    expect(card).toHaveTextContent("$120.00");
  });

  it("loads the next page when asked", async () => {
    server.use(
      http.get(listingsUrl, ({ request }) => {
        const page = new URL(request.url).searchParams.get("page");
        return page === "2"
          ? HttpResponse.json({
              count: 2,
              next: null,
              results: [listing(2, "Desk lamp")],
            })
          : HttpResponse.json({
              count: 2,
              next: `${listingsUrl}?page=2`,
              results: [listing(1, "Road bike")],
            });
      }),
    );
    const { user } = renderWithProviders(<ListingFeed />);

    await user.click(
      await screen.findByRole("button", { name: "Show more listings" }),
    );

    expect(
      await screen.findByRole("link", { name: /Desk lamp/ }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Road bike/ })).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Show more listings" }),
    ).not.toBeInTheDocument();
  });

  it("passes filters to the API", async () => {
    let requestedSeller: string | null = null;
    server.use(
      http.get(listingsUrl, ({ request }) => {
        requestedSeller = new URL(request.url).searchParams.get("seller");
        return HttpResponse.json({ count: 0, next: null, results: [] });
      }),
    );
    renderWithProviders(
      <ListingFeed
        filters={{ seller: "saad" }}
        emptyMessage="No active listings right now."
      />,
    );

    expect(
      await screen.findByText("No active listings right now."),
    ).toBeInTheDocument();
    expect(requestedSeller).toBe("saad");
  });
});
