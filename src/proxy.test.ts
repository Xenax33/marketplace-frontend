import { NextRequest } from "next/server";

import { describe, expect, it } from "vitest";

import { proxy } from "@/proxy";

function visit(path: string, { loggedIn }: { loggedIn: boolean }) {
  return proxy(
    new NextRequest(`http://localhost:3000${path}`, {
      headers: loggedIn ? { cookie: "grove_session=1" } : undefined,
    }),
  );
}

describe("proxy", () => {
  it("sends logged-out visitors of a private page to login and back", () => {
    const response = visit("/orders/7?tab=items", { loggedIn: false });

    expect(response.headers.get("location")).toBe(
      "http://localhost:3000/login?next=%2Forders%2F7%3Ftab%3Ditems",
    );
  });

  it("lets logged-in users through to private pages", () => {
    const response = visit("/cart", { loggedIn: true });

    expect(response.headers.get("location")).toBeNull();
  });

  it("sends logged-in users away from login and signup", () => {
    expect(visit("/login", { loggedIn: true }).headers.get("location")).toBe(
      "http://localhost:3000/",
    );
    expect(visit("/signup", { loggedIn: true }).headers.get("location")).toBe(
      "http://localhost:3000/",
    );
  });

  it("shows login and signup to logged-out visitors", () => {
    expect(
      visit("/login", { loggedIn: false }).headers.get("location"),
    ).toBeNull();
  });
});
