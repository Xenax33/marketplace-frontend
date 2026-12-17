import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { SignupFlow } from "@/components/auth/signup-flow";
import { MotionProvider } from "@/components/providers/motion-provider";
import { sessionStore } from "@/lib/session/session-store";
import { server } from "@/test/msw/server";

const router = vi.hoisted(() => ({ replace: vi.fn() }));

vi.mock("next/navigation", () => ({ useRouter: () => router }));

const sendCodeUrl = "http://localhost:8000/api/users/auth/signup/";
const verifyUrl = `${window.location.origin}/api/session/signup-verify`;

function renderSignupFlow() {
  render(
    <MotionProvider>
      <SignupFlow />
    </MotionProvider>,
  );
  return userEvent.setup();
}

async function requestCode(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText("Email"), "Sara@Example.com");
  await user.type(screen.getByLabelText("Username"), "sara");
  await user.type(screen.getByLabelText("Password"), "a-long-password");
  await user.click(screen.getByRole("button", { name: "Send code" }));
}

describe("SignupFlow", () => {
  beforeEach(() => {
    router.replace.mockClear();
    sessionStore.setAnonymous();
  });

  it("signs up with an email and verifies the emailed code", async () => {
    let signupBody: unknown = null;
    let verifyBody: unknown = null;
    server.use(
      http.post(sendCodeUrl, async ({ request }) => {
        signupBody = await request.json();
        return HttpResponse.json(
          { email: "sara@example.com", username: "sara" },
          { status: 201 },
        );
      }),
      http.post(verifyUrl, async ({ request }) => {
        verifyBody = await request.json();
        return HttpResponse.json({ access: "access-1" });
      }),
    );
    const user = renderSignupFlow();

    await requestCode(user);
    expect(await screen.findByText("sara@example.com")).toBeInTheDocument();
    await user.type(screen.getByLabelText("Verification code"), "123456");
    await user.click(
      screen.getByRole("button", { name: "Verify and create account" }),
    );

    expect(signupBody).toEqual({
      email: "sara@example.com",
      username: "sara",
      password: "a-long-password",
    });
    expect(verifyBody).toEqual({ email: "sara@example.com", otp: "123456" });
    expect(sessionStore.getAccessToken()).toBe("access-1");
    expect(router.replace).toHaveBeenCalledWith("/");
  });

  it("shows the API's message on the email field", async () => {
    server.use(
      http.post(sendCodeUrl, () =>
        HttpResponse.json(
          {
            email: [
              "An account with this email already exists. Please log in.",
            ],
          },
          { status: 400 },
        ),
      ),
    );
    const user = renderSignupFlow();

    await requestCode(user);

    expect(
      await screen.findByText(
        "An account with this email already exists. Please log in.",
      ),
    ).toBeInTheDocument();
    expect(screen.getByLabelText("Email")).toHaveAttribute(
      "aria-invalid",
      "true",
    );
  });

  it("shows a two-signups clash as a form message", async () => {
    server.use(
      http.post(sendCodeUrl, () =>
        HttpResponse.json(
          {
            non_field_errors: [
              "This email or username was just registered. Please try again.",
            ],
          },
          { status: 400 },
        ),
      ),
    );
    const user = renderSignupFlow();

    await requestCode(user);

    expect(
      await screen.findByText(
        "This email or username was just registered. Please try again.",
      ),
    ).toBeInTheDocument();
  });

  it("goes back to the form to change the email", async () => {
    server.use(
      http.post(sendCodeUrl, () =>
        HttpResponse.json(
          { email: "sara@example.com", username: "sara" },
          { status: 201 },
        ),
      ),
    );
    const user = renderSignupFlow();

    await requestCode(user);
    await user.click(
      await screen.findByRole("button", { name: "Change email" }),
    );

    expect(screen.getByLabelText("Email")).toBeInTheDocument();
  });

  it("explains the username rules before the user submits", () => {
    renderSignupFlow();

    const username = screen.getByLabelText("Username");
    expect(username).toHaveAccessibleDescription(
      "Letters, numbers and @ . + - _ only, no spaces. People see it as @username.",
    );
    expect(username).toHaveAttribute("maxlength", "150");
  });
});
