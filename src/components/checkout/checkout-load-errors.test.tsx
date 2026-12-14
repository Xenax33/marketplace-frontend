import { screen } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { AddressStep } from "@/components/checkout/address-step";
import { CheckoutFlow } from "@/components/checkout/checkout-flow";
import { sessionStore } from "@/lib/session/session-store";
import { server } from "@/test/msw/server";
import { renderWithProviders } from "@/test/render";

const backend = "http://localhost:8000";
const retryTimeout = { timeout: 6000 };

function failing() {
  return HttpResponse.json({ detail: "Server error." }, { status: 500 });
}

function noAddresses() {
  return HttpResponse.json({
    count: 0,
    next: null,
    previous: null,
    results: [],
  });
}

describe("checkout load errors", () => {
  beforeEach(() => {
    sessionStore.setAuthenticated("access");
  });

  afterEach(() => {
    sessionStore.setAnonymous();
  });

  it("lets the buyer retry when the cart doesn't load", async () => {
    server.use(
      http.get(`${backend}/api/cart/`, failing),
      http.get(`${backend}/api/addresses/`, noAddresses),
    );

    renderWithProviders(<CheckoutFlow />);

    expect(
      await screen.findByText("Your cart didn't load.", {}, retryTimeout),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Try again" })).toBeVisible();
  }, 10_000);

  it("lets the buyer retry when the addresses don't load", async () => {
    server.use(http.get(`${backend}/api/addresses/`, failing));

    renderWithProviders(
      <AddressStep
        selectedId={null}
        onSelect={() => {}}
        onContinue={() => {}}
      />,
    );

    expect(
      await screen.findByText("Your addresses didn't load.", {}, retryTimeout),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Try again" })).toBeVisible();
  }, 10_000);
});
