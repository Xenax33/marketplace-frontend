import { screen } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { EditProduct } from "@/components/sell/edit-product";
import { sessionStore } from "@/lib/session/session-store";
import { server } from "@/test/msw/server";
import { renderWithProviders } from "@/test/render";

const productUrl = "http://localhost:8000/api/products/my-products/31/";

function respondWithStatus(status: number) {
  server.use(
    http.get(productUrl, () =>
      HttpResponse.json({ detail: "Failed." }, { status }),
    ),
  );
}

describe("EditProduct load errors", () => {
  beforeEach(() => {
    sessionStore.setAuthenticated("access");
  });

  afterEach(() => {
    sessionStore.setAnonymous();
  });

  it("lets the seller retry when the product doesn't load", async () => {
    respondWithStatus(500);

    renderWithProviders(<EditProduct productId={31} />);

    expect(
      await screen.findByText(
        "This product didn't load.",
        {},
        { timeout: 6000 },
      ),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Try again" })).toBeVisible();
  }, 10_000);

  it("still says the product doesn't exist for a 404", async () => {
    respondWithStatus(404);

    renderWithProviders(<EditProduct productId={31} />);

    expect(
      await screen.findByText("This product doesn't exist or isn't yours."),
    ).toBeInTheDocument();
    expect(
      screen.queryByText("This product didn't load."),
    ).not.toBeInTheDocument();
  });
});
