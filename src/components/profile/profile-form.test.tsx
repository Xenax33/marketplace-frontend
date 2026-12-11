import { screen } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { ProfileForm } from "@/components/profile/profile-form";
import type { MyProfile } from "@/lib/queries/profile";
import { sessionStore } from "@/lib/session/session-store";
import { server } from "@/test/msw/server";
import { renderWithProviders } from "@/test/render";

const profileUrl = "http://localhost:8000/api/users/me/";

const profile: MyProfile = {
  phone_number: "+923001234567",
  username: "saad",
  first_name: "Saad",
  last_name: "Akbar",
  email: "",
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
});
