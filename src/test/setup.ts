import "@testing-library/jest-dom/vitest";

import { cleanup } from "@testing-library/react";
import { afterAll, afterEach, beforeAll, vi } from "vitest";

import { IntersectionObserverStub } from "@/test/intersection-observer-stub";
import { server } from "@/test/msw/server";
import {
  failOnUnhandledRequests,
  recordUnhandledRequests,
} from "@/test/msw/unhandled-requests";

vi.stubGlobal("IntersectionObserver", IntersectionObserverStub);

beforeAll(() => {
  server.listen({ onUnhandledFrame: "error" });
  recordUnhandledRequests(server);
});

afterEach(() => {
  cleanup();
  server.resetHandlers();
  failOnUnhandledRequests();
});

afterAll(() => {
  server.close();
});
