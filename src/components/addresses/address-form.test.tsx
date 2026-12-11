import { screen, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { AddressForm } from "@/components/addresses/address-form";
import type { Address } from "@/lib/queries/addresses";
import { sessionStore } from "@/lib/session/session-store";
import { server } from "@/test/msw/server";
import { renderWithProviders } from "@/test/render";

const addressesUrl = "http://localhost:8000/api/addresses/";

const address: Address = {
  id: 7,
  full_name: "Saad Akbar",
  phone_number: "+923001234567",
  line1: "House 12, Street 4",
  line2: "",
  city: "Lahore",
  state: "Punjab",
  postal_code: "54000",
  country: "PK",
  is_default: true,
};

describe("AddressForm", () => {
  beforeEach(() => {
    sessionStore.setAuthenticated("access");
    server.use(
      http.get(addressesUrl, () =>
        HttpResponse.json({ count: 0, results: [] }),
      ),
    );
  });

  afterEach(() => {
    sessionStore.setAnonymous();
  });

  it("creates an address with a normalised phone number", async () => {
    let sentBody: unknown = null;
    server.use(
      http.post(addressesUrl, async ({ request }) => {
        sentBody = await request.json();
        return HttpResponse.json({ ...address, id: 8 }, { status: 201 });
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
      is_default: false,
    });
  });

  it("sends only the changed fields when editing", async () => {
    let sentBody: unknown = null;
    server.use(
      http.patch(`${addressesUrl}7/`, async ({ request }) => {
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
