import { screen } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { ListingDetailView } from "@/components/listings/listing-detail-view";
import { server } from "@/test/msw/server";
import { renderWithProviders } from "@/test/render";

const notFound = vi.fn<() => void>();

vi.mock("next/navigation", () => ({ notFound: () => notFound() }));

const listingUrl = "http://localhost:8000/api/listings/9/";

function respondWithStatus(status: number) {
  server.use(
    http.get(listingUrl, () =>
      HttpResponse.json({ detail: "Failed." }, { status }),
    ),
    http.get("http://localhost:8000/api/categories/", () =>
      HttpResponse.json([]),
    ),
  );
}

describe("ListingDetailView load errors", () => {
  beforeEach(() => {
    notFound.mockClear();
  });

  it("lets the visitor retry when the listing doesn't load", async () => {
    respondWithStatus(500);

    renderWithProviders(<ListingDetailView listingId={9} />);

    expect(
      await screen.findByText(
        "This listing didn't load.",
        {},
        { timeout: 6000 },
      ),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Try again" })).toBeVisible();
    expect(notFound).not.toHaveBeenCalled();
  }, 10_000);

  it("shows the not found page when the listing is gone", async () => {
    respondWithStatus(404);

    renderWithProviders(<ListingDetailView listingId={9} />);

    await vi.waitFor(() => expect(notFound).toHaveBeenCalled());
  });
});
