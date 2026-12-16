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

function noAddress() {
  return HttpResponse.json({ detail: "Not found." }, { status: 404 });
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
      http.get(`${backend}/api/users/me/address/`, noAddress),
    );

    renderWithProviders(<CheckoutFlow />);

    expect(
      await screen.findByText("Your cart didn't load.", {}, retryTimeout),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Try again" })).toBeVisible();
  }, 10_000);

  it("lets the buyer retry when the address doesn't load", async () => {
    server.use(http.get(`${backend}/api/users/me/address/`, failing));

    renderWithProviders(<AddressStep onContinue={() => {}} />);

    expect(
      await screen.findByText("Your address didn't load.", {}, retryTimeout),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Try again" })).toBeVisible();
  }, 10_000);
});
