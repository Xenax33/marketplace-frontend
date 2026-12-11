import { describe, expect, it } from "vitest";

import { failOnUnhandledRequests } from "@/test/msw/unhandled-requests";

const unmockedUrl = "http://localhost:8000/api/not-mocked/";

describe("failOnUnhandledRequests", () => {
  it("reports an unmocked request even when the code catches the error", async () => {
    await fetch(unmockedUrl).catch(() => null);

    expect(() => failOnUnhandledRequests()).toThrow(
      `Unmocked requests: GET ${unmockedUrl}`,
    );
  });

  it("stays quiet when every request was mocked", () => {
    expect(() => failOnUnhandledRequests()).not.toThrow();
  });
});
