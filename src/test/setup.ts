import "@testing-library/jest-dom/vitest";

import { cleanup } from "@testing-library/react";
import { afterAll, afterEach, beforeAll } from "vitest";

import { server } from "@/test/msw/server";
import {
  failOnUnhandledRequests,
  recordUnhandledRequests,
} from "@/test/msw/unhandled-requests";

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
