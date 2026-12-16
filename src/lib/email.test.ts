import { describe, expect, it } from "vitest";

import { emailSchema } from "@/lib/email";

describe("emailSchema", () => {
  it("trims and lower-cases the address", () => {
    expect(emailSchema.parse("  Sara@Example.COM ")).toBe("sara@example.com");
  });

  it("asks for an email when the field is empty", () => {
    const result = emailSchema.safeParse("   ");

    expect(result.error?.issues[0]?.message).toBe("Enter your email.");
  });

  it("rejects something that isn't an email", () => {
    const result = emailSchema.safeParse("sara@");

    expect(result.error?.issues[0]?.message).toBe(
      "Enter a valid email, like you@example.com.",
    );
  });
});
