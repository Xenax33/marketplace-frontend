import { describe, expect, it } from "vitest";

import { findActiveNavHref } from "@/lib/navigation";

describe("findActiveNavHref", () => {
  it.each([
    ["/", "/"],
    ["/search", "/search"],
    ["/chats/42", "/chats"],
    ["/account/addresses", "/account"],
  ])("marks %s as belonging to the %s tab", (pathname, expected) => {
    expect(findActiveNavHref(pathname)).toBe(expected);
  });

  it("does not treat every path as Home", () => {
    expect(findActiveNavHref("/cart")).toBeNull();
  });

  it("does not match a tab by a shared prefix alone", () => {
    expect(findActiveNavHref("/seller-tips")).toBeNull();
  });
});
