import { screen, within } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { MyAddress } from "@/components/addresses/my-address";
import type { Address } from "@/lib/queries/address";
import { sessionStore } from "@/lib/session/session-store";
import { server } from "@/test/msw/server";
import { renderWithProviders } from "@/test/render";

const addressUrl = "http://localhost:8000/api/users/me/address/";

const address: Address = {
  full_name: "Saad Akbar",
  phone_number: "+923001234567",
  line1: "House 12, Street 4",
  line2: "",
  city: "Lahore",
  state: "Punjab",
  postal_code: "54000",
  country: "PK",
};

function notFound() {
  return HttpResponse.json({ detail: "Not found." }, { status: 404 });
}

describe("MyAddress", () => {
  beforeEach(() => {
    sessionStore.setAuthenticated("access");
  });

  afterEach(() => {
    sessionStore.setAnonymous();
  });

  it("invites the user to add an address when the API has none", async () => {
    server.use(http.get(addressUrl, notFound));

    renderWithProviders(<MyAddress />);

    expect(
      await screen.findByRole("heading", { name: "No address yet" }),
    ).toBeInTheDocument();
    expect(screen.queryByText("Your address didn't load.")).toBeNull();
  });

  it("adds an address and shows it", async () => {
    server.use(
      http.get(addressUrl, notFound),
      http.post(addressUrl, () => HttpResponse.json(address, { status: 201 })),
    );
    const { user } = renderWithProviders(<MyAddress />);

    await user.click(
      await screen.findByRole("button", { name: "Add address" }),
    );
    await user.type(screen.getByLabelText("Full name"), "Saad Akbar");
    await user.type(screen.getByLabelText("Phone number"), "0300 1234567");
    await user.type(screen.getByLabelText("Street address"), "House 12");
    await user.type(screen.getByLabelText("City"), "Lahore");
    await user.click(
      within(screen.getByRole("dialog")).getByRole("button", {
        name: "Add address",
      }),
    );

    expect(
      await screen.findByRole("heading", { name: "Saad Akbar" }),
    ).toBeInTheDocument();
  });

  it("deletes the address after confirming", async () => {
    let wasDeleted = false;
    server.use(
      http.get(addressUrl, () => HttpResponse.json(address)),
      http.delete(addressUrl, () => {
        wasDeleted = true;
        return new HttpResponse(null, { status: 204 });
      }),
    );
    const { user } = renderWithProviders(<MyAddress />);

    await user.click(await screen.findByRole("button", { name: "Delete" }));
    await user.click(screen.getByRole("button", { name: "Delete address" }));

    expect(
      await screen.findByRole("heading", { name: "No address yet" }),
    ).toBeInTheDocument();
    expect(wasDeleted).toBe(true);
  });
});
