import { afterEach, describe, expect, it, vi } from "vitest";

import { bufferedFetch } from "@/lib/api/buffered-fetch";

describe("bufferedFetch", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("sends the body as bytes, not a stream, so Django's dev server can read it", async () => {
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(new Response("{}"));

    await bufferedFetch(
      new Request("http://localhost:8000/api/users/auth/login/verify/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: "saad@example.com", otp: "123456" }),
      }),
    );

    const [url, init] = fetchSpy.mock.calls[0] ?? [];
    expect(url).toBe("http://localhost:8000/api/users/auth/login/verify/");
    expect(init?.body).toBeInstanceOf(ArrayBuffer);
    expect(new TextDecoder().decode(init?.body as ArrayBuffer)).toBe(
      '{"email":"saad@example.com","otp":"123456"}',
    );
    expect(new Headers(init?.headers).get("Content-Type")).toBe(
      "application/json",
    );
  });

  it("sends no body for GET requests", async () => {
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(new Response("{}"));

    await bufferedFetch(new Request("http://localhost:8000/api/users/me/"));

    expect(fetchSpy.mock.calls[0]?.[1]?.body).toBeUndefined();
  });
});
