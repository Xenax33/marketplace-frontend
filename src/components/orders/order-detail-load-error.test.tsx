import { screen } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { OrderDetailView } from "@/components/orders/order-detail-view";
import { sessionStore } from "@/lib/session/session-store";
import { server } from "@/test/msw/server";
import { renderWithProviders } from "@/test/render";

const orderUrl = "http://localhost:8000/api/orders/41/";

function respondWithStatus(status: number) {
  server.use(
    http.get(orderUrl, () =>
      HttpResponse.json({ detail: "Failed." }, { status }),
    ),
  );
}

describe("OrderDetailView load errors", () => {
  beforeEach(() => {
    sessionStore.setAuthenticated("access");
  });

  afterEach(() => {
    sessionStore.setAnonymous();
  });

  it("lets the buyer retry when the order doesn't load", async () => {
    respondWithStatus(500);

    renderWithProviders(<OrderDetailView role="buyer" orderId={41} />);

    expect(
      await screen.findByText("This order didn't load.", {}, { timeout: 6000 }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Try again" })).toBeVisible();
  }, 10_000);

  it("still says the order doesn't exist for a 404", async () => {
    respondWithStatus(404);

    renderWithProviders(<OrderDetailView role="buyer" orderId={41} />);

    expect(
      await screen.findByText("This order doesn't exist or isn't yours."),
    ).toBeInTheDocument();
    expect(
      screen.queryByText("This order didn't load."),
    ).not.toBeInTheDocument();
  });
});
