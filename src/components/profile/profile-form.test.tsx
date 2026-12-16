import { screen } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { ProfileForm } from "@/components/profile/profile-form";
import type { Me } from "@/lib/queries/profile";
import { sessionStore } from "@/lib/session/session-store";
import { server } from "@/test/msw/server";
import { renderWithProviders } from "@/test/render";

const profileUrl = "http://localhost:8000/api/users/me/";

const profile: Me = {
  email: "saad@example.com",
  phone_number: "+923001234567",
  username: "saad",
  first_name: "Saad",
  last_name: "Akbar",
  bio: "Selling old books.",
  avatar: null,
  date_joined: "2026-12-01T10:00:00Z",
};

describe("ProfileForm", () => {
  beforeEach(() => {
    sessionStore.setAuthenticated("access");
  });

  afterEach(() => {
    sessionStore.setAnonymous();
  });

  it("sends only the field the user changed", async () => {
    let sentBody: unknown = null;
    server.use(
      http.patch(profileUrl, async ({ request }) => {
        sentBody = await request.json();
        return HttpResponse.json({
          ...profile,
          bio: "Selling books and bikes.",
        });
      }),
    );
    const { user } = renderWithProviders(<ProfileForm profile={profile} />);

    const bio = screen.getByLabelText("Bio");
    await user.clear(bio);
    await user.type(bio, "Selling books and bikes.");
    await user.click(screen.getByRole("button", { name: "Save changes" }));

    expect(await screen.findByRole("status")).toHaveTextContent(
      "Profile saved.",
    );
    expect(sentBody).toEqual({ bio: "Selling books and bikes." });
  });

  it("sends an empty string when the user clears a field", async () => {
    let sentBody: unknown = null;
    server.use(
      http.patch(profileUrl, async ({ request }) => {
        sentBody = await request.json();
        return HttpResponse.json({ ...profile, last_name: "" });
      }),
    );
    const { user } = renderWithProviders(<ProfileForm profile={profile} />);

    await user.clear(screen.getByLabelText("Last name"));
    await user.click(screen.getByRole("button", { name: "Save changes" }));

    await screen.findByRole("status");
    expect(sentBody).toEqual({ last_name: "" });
  });

  it("can't be submitted before anything changes", () => {
    renderWithProviders(<ProfileForm profile={profile} />);

    expect(screen.getByRole("button", { name: "Save changes" })).toBeDisabled();
  });

  it("shows the API's error on the username field", async () => {
    server.use(
      http.patch(profileUrl, () =>
        HttpResponse.json(
          { username: ["This username is already taken."] },
          { status: 400 },
        ),
      ),
    );
    const { user } = renderWithProviders(<ProfileForm profile={profile} />);

    const username = screen.getByLabelText("Username");
    await user.clear(username);
    await user.type(username, "taken");
    await user.click(screen.getByRole("button", { name: "Save changes" }));

    expect(
      await screen.findByText("This username is already taken."),
    ).toBeInTheDocument();
  });

  it("shows the email as read-only", () => {
    renderWithProviders(<ProfileForm profile={profile} />);

    expect(screen.getByLabelText("Email")).toHaveValue("saad@example.com");
    expect(screen.getByLabelText("Email")).toHaveAttribute("readonly");
  });

  it("sends a changed phone number in E.164 format", async () => {
    let sentBody: unknown = null;
    server.use(
      http.patch(profileUrl, async ({ request }) => {
        sentBody = await request.json();
        return HttpResponse.json({ ...profile, phone_number: "+923331234567" });
      }),
    );
    const { user } = renderWithProviders(<ProfileForm profile={profile} />);

    const phone = screen.getByLabelText("Phone number (optional)");
    await user.clear(phone);
    await user.type(phone, "0333 1234567");
    await user.click(screen.getByRole("button", { name: "Save changes" }));

    await screen.findByRole("status");
    expect(sentBody).toEqual({ phone_number: "+923331234567" });
  });

  it("clears the phone number with an empty string", async () => {
    let sentBody: unknown = null;
    server.use(
      http.patch(profileUrl, async ({ request }) => {
        sentBody = await request.json();
        return HttpResponse.json({ ...profile, phone_number: "" });
      }),
    );
    const { user } = renderWithProviders(<ProfileForm profile={profile} />);

    await user.clear(screen.getByLabelText("Phone number (optional)"));
    await user.click(screen.getByRole("button", { name: "Save changes" }));

    await screen.findByRole("status");
    expect(sentBody).toEqual({ phone_number: "" });
  });

  it("rejects a phone number with letters before calling the API", async () => {
    const { user } = renderWithProviders(<ProfileForm profile={profile} />);

    const phone = screen.getByLabelText("Phone number (optional)");
    await user.clear(phone);
    await user.type(phone, "0300-CALL-NOW");
    await user.click(screen.getByRole("button", { name: "Save changes" }));

    expect(
      await screen.findByText(/Enter a valid phone number/),
    ).toBeInTheDocument();
  });
});
