import { screen } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";

import { SellerProfile } from "@/components/profile/seller-profile";
import { server } from "@/test/msw/server";
import { renderWithProviders } from "@/test/render";

const profileUrl = "http://localhost:8000/api/users/saad/";

describe("SellerProfile", () => {
  it("lets the visitor retry when the profile doesn't load", async () => {
    server.use(
      http.get(profileUrl, () =>
        HttpResponse.json({ detail: "Server error." }, { status: 500 }),
      ),
    );

    renderWithProviders(<SellerProfile username="saad" />);

    expect(
      await screen.findByText(
        "This profile didn't load.",
        {},
        { timeout: 6000 },
      ),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Try again" })).toBeVisible();
  }, 10_000);

  it("still says the seller wasn't found for a 404", async () => {
    server.use(
      http.get(profileUrl, () =>
        HttpResponse.json({ detail: "Not found." }, { status: 404 }),
      ),
    );

    renderWithProviders(<SellerProfile username="saad" />);

    expect(
      await screen.findByRole("heading", { name: "Seller not found" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByText("This profile didn't load."),
    ).not.toBeInTheDocument();
  });
});
