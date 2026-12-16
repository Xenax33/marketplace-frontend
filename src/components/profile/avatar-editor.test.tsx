import { screen, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { AvatarEditor } from "@/components/profile/avatar-editor";
import type { Me } from "@/lib/queries/profile";
import { sessionStore } from "@/lib/session/session-store";
import { server } from "@/test/msw/server";
import { renderWithProviders } from "@/test/render";

const profileUrl = "http://localhost:8000/api/users/me/";

const profile: Me = {
  email: "saad@example.com",
  phone_number: "+923001234567",
  username: "saad",
  avatar: null,
  date_joined: "2026-12-01T10:00:00Z",
};

describe("AvatarEditor", () => {
  beforeEach(() => {
    sessionStore.setAuthenticated("access");
  });

  afterEach(() => {
    sessionStore.setAnonymous();
  });

  it("sends the photo as an avatar part of a multipart request", async () => {
    let contentType: string | null = null;
    let uploadedPart = "";
    server.use(
      http.patch(profileUrl, async ({ request }) => {
        contentType = request.headers.get("Content-Type");
        uploadedPart = await request.text();
        return HttpResponse.json({
          ...profile,
          avatar: "http://localhost:8000/media/avatars/avatar.png",
        });
      }),
    );
    const { user } = renderWithProviders(<AvatarEditor profile={profile} />);

    await user.upload(
      screen.getByLabelText("Change photo"),
      new File(["image"], "me.png", { type: "image/png" }),
    );

    await waitFor(() =>
      expect(uploadedPart).toContain(
        'Content-Disposition: form-data; name="avatar"',
      ),
    );
    expect(contentType).toMatch(/^multipart\/form-data; boundary=/);
  });

  it("rejects a file over 5 MB without uploading it", async () => {
    let uploads = 0;
    server.use(
      http.patch(profileUrl, () => {
        uploads += 1;
        return HttpResponse.json(profile);
      }),
    );
    const { user } = renderWithProviders(<AvatarEditor profile={profile} />);

    await user.upload(
      screen.getByLabelText("Change photo"),
      new File([new Uint8Array(5 * 1024 * 1024 + 1)], "big.png", {
        type: "image/png",
      }),
    );

    expect(
      await screen.findByText("Image must be 5 MB or smaller."),
    ).toBeInTheDocument();
    expect(uploads).toBe(0);
  });
});
