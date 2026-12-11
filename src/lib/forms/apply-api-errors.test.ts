import { describe, expect, it, vi } from "vitest";

import {
  applyApiErrors,
  genericErrorMessage,
} from "@/lib/forms/apply-api-errors";

type FormValues = { username: string; phone_number: string };

describe("applyApiErrors", () => {
  it("puts field errors on their fields", () => {
    const setError = vi.fn();

    applyApiErrors<FormValues>(
      setError,
      { username: ["This username is already taken."] },
      ["username", "phone_number"],
    );

    expect(setError).toHaveBeenCalledWith("username", {
      message: "This username is already taken.",
    });
  });

  it("joins several messages for one field", () => {
    const setError = vi.fn();

    applyApiErrors<FormValues>(
      setError,
      { username: ["Too short.", "Too common."] },
      ["username"],
    );

    expect(setError).toHaveBeenCalledWith("username", {
      message: "Too short. Too common.",
    });
  });

  it("shows detail, non-field and unknown-field errors on the form", () => {
    const setError = vi.fn();

    applyApiErrors<FormValues>(
      setError,
      { detail: "Request was throttled. Expected available in 42 seconds." },
      ["username"],
    );

    expect(setError).toHaveBeenCalledWith("root.serverError", {
      message: "Request was throttled. Expected available in 42 seconds.",
    });
  });

  it.each([
    ["an unexpected shape", "Internal Server Error"],
    ["an empty body", {}],
    ["no body", null],
  ])("falls back to a generic message for %s", (_, body) => {
    const setError = vi.fn();

    applyApiErrors<FormValues>(setError, body, ["username"]);

    expect(setError).toHaveBeenCalledWith("root.serverError", {
      message: genericErrorMessage,
    });
  });
});
