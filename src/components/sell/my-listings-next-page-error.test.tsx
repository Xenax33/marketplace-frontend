import { screen } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { MyListings } from "@/components/sell/my-listings";
import type { MyListing } from "@/lib/queries/my-listings";
import { sessionStore } from "@/lib/session/session-store";
import { server } from "@/test/msw/server";
import { renderWithProviders } from "@/test/render";

const myListingsUrl = "http://localhost:8000/api/my-listings/";

const listing: MyListing = {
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

describe("MyListings next page", () => {
  beforeEach(() => {
    sessionStore.setAuthenticated("access");
  });

  afterEach(() => {
    sessionStore.setAnonymous();
  });

  it("says so when showing more listings fails", async () => {
    server.use(
      http.get(myListingsUrl, ({ request }) =>
        new URL(request.url).searchParams.get("page") === "2"
          ? HttpResponse.json({ detail: "Server error." }, { status: 500 })
          : HttpResponse.json({
              count: 2,
              next: `${myListingsUrl}?page=2`,
              results: [listing],
            }),
      ),
    );

    const { user } = renderWithProviders(<MyListings />);
    await user.click(await screen.findByRole("button", { name: "Show more" }));

    expect(
      await screen.findByText(
        "More listings didn't load.",
        {},
        { timeout: 6000 },
      ),
    ).toBeInTheDocument();
  }, 10_000);
});
