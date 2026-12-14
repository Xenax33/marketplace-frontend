import { screen } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { afterEach, describe, expect, it } from "vitest";

import { AddressBook } from "@/components/addresses/address-book";
import { genericErrorMessage } from "@/lib/forms/apply-api-errors";
import type { Address } from "@/lib/queries/addresses";
import { sessionStore } from "@/lib/session/session-store";
import { server } from "@/test/msw/server";
import { renderWithProviders } from "@/test/render";

const addressesUrl = "http://localhost:8000/api/addresses/";

function address(id: number, isDefault: boolean): Address {
  return {
    id,
    full_name: "Saad Akbar",
    phone_number: "+923001234567",
    line1: `${id} Main Street`,
    line2: "",
    city: "Lahore",
    state: "",
    postal_code: "",
    country: "PK",
    is_default: isDefault,
  };
}

describe("AddressBook", () => {
  afterEach(() => {
    sessionStore.setAnonymous();
  });

  it("tells the user when setting the default address fails", async () => {
    sessionStore.setAuthenticated("access");
    server.use(
      http.get(addressesUrl, () =>
        HttpResponse.json({
          count: 2,
          next: null,
          previous: null,
          results: [address(1, true), address(2, false)],
        }),
      ),
      http.patch(`${addressesUrl}2/`, () =>
        HttpResponse.json({ detail: "Server error." }, { status: 500 }),
      ),
    );

    const { user } = renderWithProviders(<AddressBook />);
    await user.click(
      await screen.findByRole("button", { name: "Set as default" }),
    );

    expect(await screen.findByText(genericErrorMessage)).toBeInTheDocument();
  });
});
