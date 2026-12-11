import { screen, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { MyListings } from "@/components/sell/my-listings";
import type { MyListing } from "@/lib/queries/my-listings";
import { sessionStore } from "@/lib/session/session-store";
import { server } from "@/test/msw/server";
import { renderWithProviders } from "@/test/render";

const myListingsUrl = "http://localhost:8000/api/my-listings/";

function myListing(overrides: Partial<MyListing>): MyListing {
  return {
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
    ...overrides,
  };
}

describe("MyListings", () => {
  beforeEach(() => {
    sessionStore.setAuthenticated("access");
  });

  afterEach(() => {
    sessionStore.setAnonymous();
  });

  it("asks the API for the chosen status tab", async () => {
    const requestedStatuses: (string | null)[] = [];
    server.use(
      http.get(myListingsUrl, ({ request }) => {
        requestedStatuses.push(new URL(request.url).searchParams.get("status"));
        return HttpResponse.json({ count: 0, next: null, results: [] });
      }),
    );
    const { user } = renderWithProviders(<MyListings />);

    await screen.findByText("You haven't listed anything yet.");
    await user.click(screen.getByRole("button", { name: "Hidden" }));

    expect(
      await screen.findByText("No listings with this status."),
    ).toBeInTheDocument();
    expect(requestedStatuses).toEqual([null, "hidden"]);
  });

  it("hides an active listing", async () => {
    let patchBody: unknown = null;
    server.use(
      http.get(myListingsUrl, () =>
        HttpResponse.json({ count: 1, next: null, results: [myListing({})] }),
      ),
      http.patch(`${myListingsUrl}31/`, async ({ request }) => {
        patchBody = await request.json();
        return HttpResponse.json(myListing({ status: "hidden" }));
      }),
    );
    const { user } = renderWithProviders(<MyListings />);

    await user.click(
      await screen.findByRole("button", { name: "Hide Road bike" }),
    );

    await waitFor(() => expect(patchBody).toEqual({ status: "hidden" }));
  });

  it("shows sold-out listings with their status", async () => {
    server.use(
      http.get(myListingsUrl, () =>
        HttpResponse.json({
          count: 1,
          next: null,
          results: [myListing({ status: "sold_out", quantity: 0 })],
        }),
      ),
    );
    renderWithProviders(<MyListings />);

    const row = (await screen.findByText("0 in stock")).closest("article");
    expect(row).toHaveTextContent("Sold out");
  });
});
