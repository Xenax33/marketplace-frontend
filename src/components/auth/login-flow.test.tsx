import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { LoginFlow } from "@/components/auth/login-flow";
import { MotionProvider } from "@/components/providers/motion-provider";
import { sessionStore } from "@/lib/session/session-store";
import { server } from "@/test/msw/server";

const router = vi.hoisted(() => ({ replace: vi.fn() }));

vi.mock("next/navigation", () => ({ useRouter: () => router }));

const sendCodeUrl = "http://localhost:8000/api/users/auth/login/";
const verifyUrl = `${window.location.origin}/api/session/login-verify`;

function renderLoginFlow() {
  render(
    <MotionProvider>
      <LoginFlow />
    </MotionProvider>,
  );
  return userEvent.setup();
}

async function requestCode(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText("Email"), " Sara@Example.com");
  await user.click(screen.getByRole("button", { name: "Send code" }));
}

describe("LoginFlow", () => {
  beforeEach(() => {
    router.replace.mockClear();
    sessionStore.setAnonymous();
  });

  it("sends the normalised email, then logs in with the code", async () => {
    let sentBody: unknown = null;
    server.use(
      http.post(sendCodeUrl, async ({ request }) => {
        sentBody = await request.json();
        return HttpResponse.json({ detail: "Verification code sent." });
      }),
      http.post(verifyUrl, () => HttpResponse.json({ access: "access-1" })),
    );
    const user = renderLoginFlow();

    await requestCode(user);
    await user.type(
      await screen.findByLabelText("Verification code"),
      "123456",
    );
    await user.click(screen.getByRole("button", { name: "Verify and log in" }));

    expect(sentBody).toEqual({ email: "sara@example.com" });
    expect(sessionStore.getAccessToken()).toBe("access-1");
    expect(router.replace).toHaveBeenCalledWith("/");
  });

  it("shows the API's message on the email field", async () => {
    server.use(
      http.post(sendCodeUrl, () =>
        HttpResponse.json(
          { email: ["No account found with this email. Please sign up."] },
          { status: 400 },
        ),
      ),
    );
    const user = renderLoginFlow();

    await requestCode(user);

    expect(
      await screen.findByText(
        "No account found with this email. Please sign up.",
      ),
    ).toBeInTheDocument();
    expect(screen.getByLabelText("Email")).toHaveAttribute(
      "aria-invalid",
      "true",
    );
  });

  it("keeps the user on the code step when the code is wrong", async () => {
    server.use(
      http.post(sendCodeUrl, () =>
        HttpResponse.json({ detail: "Verification code sent." }),
      ),
      http.post(verifyUrl, () =>
        HttpResponse.json(
          { otp: ["Invalid or expired code."] },
          { status: 400 },
        ),
      ),
    );
    const user = renderLoginFlow();

    await requestCode(user);
    await user.type(
      await screen.findByLabelText("Verification code"),
      "000000",
    );
    await user.click(screen.getByRole("button", { name: "Verify and log in" }));

    expect(
      await screen.findByText("Invalid or expired code."),
    ).toBeInTheDocument();
    expect(router.replace).not.toHaveBeenCalled();
  });

  it("validates the email before calling the API", async () => {
    const user = renderLoginFlow();

    await user.type(screen.getByLabelText("Email"), "sara@");
    await user.click(screen.getByRole("button", { name: "Send code" }));

    expect(
      await screen.findByText("Enter a valid email, like you@example.com."),
    ).toBeInTheDocument();
  });
});
