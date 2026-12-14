import { screen } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { EditListing } from "@/components/sell/edit-listing";
import { sessionStore } from "@/lib/session/session-store";
import { server } from "@/test/msw/server";
import { renderWithProviders } from "@/test/render";

const listingUrl = "http://localhost:8000/api/my-listings/31/";

function respondWithStatus(status: number) {
  server.use(
    http.get(listingUrl, () =>
      HttpResponse.json({ detail: "Failed." }, { status }),
    ),
  );
}

describe("EditListing load errors", () => {
  beforeEach(() => {
    sessionStore.setAuthenticated("access");
  });

  afterEach(() => {
    sessionStore.setAnonymous();
  });

  it("lets the seller retry when the listing doesn't load", async () => {
    respondWithStatus(500);

    renderWithProviders(<EditListing listingId={31} />);

    expect(
      await screen.findByText(
        "This listing didn't load.",
        {},
        { timeout: 6000 },
      ),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Try again" })).toBeVisible();
  }, 10_000);

  it("still says the listing doesn't exist for a 404", async () => {
    respondWithStatus(404);

    renderWithProviders(<EditListing listingId={31} />);

    expect(
      await screen.findByText("This listing doesn't exist or isn't yours."),
    ).toBeInTheDocument();
    expect(
      screen.queryByText("This listing didn't load."),
    ).not.toBeInTheDocument();
  });
});
