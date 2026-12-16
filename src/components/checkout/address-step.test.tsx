import { screen } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { AddressStep } from "@/components/checkout/address-step";
import { sessionStore } from "@/lib/session/session-store";
import { server } from "@/test/msw/server";
import { renderWithProviders } from "@/test/render";

const addressUrl = "http://localhost:8000/api/users/me/address/";

describe("AddressStep", () => {
  beforeEach(() => {
    sessionStore.setAuthenticated("access");
  });

  afterEach(() => {
    sessionStore.setAnonymous();
  });

  it("asks for an address and won't continue without one", async () => {
    server.use(
      http.get(addressUrl, () =>
        HttpResponse.json({ detail: "Not found." }, { status: 404 }),
      ),
    );

    renderWithProviders(<AddressStep onContinue={() => {}} />);

    expect(
      await screen.findByRole("button", { name: "Add address" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Continue to payment" }),
    ).toBeDisabled();
  });
});
