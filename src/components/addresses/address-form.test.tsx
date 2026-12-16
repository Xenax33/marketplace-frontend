import { screen, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { AddressForm } from "@/components/addresses/address-form";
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

describe("AddressForm", () => {
  beforeEach(() => {
    sessionStore.setAuthenticated("access");
    server.use(
      http.get(addressUrl, () =>
        HttpResponse.json({ detail: "Not found." }, { status: 404 }),
      ),
    );
  });

  afterEach(() => {
    sessionStore.setAnonymous();
  });

  it("creates an address with a normalised phone number", async () => {
    let sentBody: unknown = null;
    server.use(
      http.post(addressUrl, async ({ request }) => {
        sentBody = await request.json();
        return HttpResponse.json(address, { status: 201 });
      }),
    );
    const onSaved = vi.fn();
    const { user } = renderWithProviders(<AddressForm onSaved={onSaved} />);

    await user.type(screen.getByLabelText("Full name"), "Saad Akbar");
    await user.type(screen.getByLabelText("Phone number"), "0300-1234567");
    await user.type(screen.getByLabelText("Street address"), "House 12");
    await user.type(screen.getByLabelText("City"), "Lahore");
    await user.click(screen.getByRole("button", { name: "Add address" }));

    await waitFor(() => expect(onSaved).toHaveBeenCalled());
    expect(sentBody).toMatchObject({
      full_name: "Saad Akbar",
      phone_number: "+923001234567",
      line1: "House 12",
      city: "Lahore",
      country: "PK",
    });
  });

  it("sends only the changed fields when editing", async () => {
    let sentBody: unknown = null;
    server.use(
      http.patch(addressUrl, async ({ request }) => {
        sentBody = await request.json();
        return HttpResponse.json({ ...address, city: "Karachi" });
      }),
    );
    const onSaved = vi.fn();
    const { user } = renderWithProviders(
      <AddressForm address={address} onSaved={onSaved} />,
    );

    const city = screen.getByLabelText("City");
    await user.clear(city);
    await user.type(city, "Karachi");
    await user.click(screen.getByRole("button", { name: "Save changes" }));

    await waitFor(() => expect(onSaved).toHaveBeenCalled());
    expect(sentBody).toEqual({ city: "Karachi" });
  });

  it("shows required-field messages before calling the API", async () => {
    const { user } = renderWithProviders(<AddressForm onSaved={vi.fn()} />);

    await user.click(screen.getByRole("button", { name: "Add address" }));

    expect(
      await screen.findByText("Enter the recipient's full name."),
    ).toBeInTheDocument();
    expect(screen.getByText("Enter the city.")).toBeInTheDocument();
  });
});
