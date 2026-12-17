import { screen, waitFor } from "@testing-library/react";
import { delay, http, HttpResponse } from "msw";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ProductDetailView } from "@/components/products/product-detail-view";
import type { ProductDetail } from "@/lib/queries/products";
import { productQueryOptions } from "@/lib/queries/products";
import { myProfileQueryKey } from "@/lib/queries/profile";
import { createQueryClient } from "@/lib/queries/query-client";
import { sessionStore } from "@/lib/session/session-store";
import { server } from "@/test/msw/server";
import { renderWithProviders } from "@/test/render";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
}));

const backend = "http://localhost:8000";
const heartName = "Save Road bike to wishlist";

const product: ProductDetail = {
  id: 9,
  title: "Road bike",
  price: "350.00",
  city: "Lahore",
  condition: "used",
  status: "active",
  category: "sports-hobbies",
  seller: {
    username: "ali",
    first_name: "Ali",
    last_name: "",
    bio: "",
    avatar: null,
    date_joined: "2026-01-15T10:00:00Z",
  },
  cover_image: "",
  is_wishlisted: false,
  created_at: "2026-12-10T12:00:00Z",
  description: "Aluminium frame.",
  quantity: 2,
  images: [],
};

function respondWith(detail: ProductDetail, username = "saad") {
  server.use(
    http.get(`${backend}/api/products/categories/`, () =>
      HttpResponse.json([]),
    ),
    http.get(`${backend}/api/products/9/`, () => HttpResponse.json(detail)),
    http.get(`${backend}/api/users/me/`, () =>
      HttpResponse.json({
        email: `${username}@example.com`,
        username,
        date_joined: "2026-01-15T10:00:00Z",
      }),
    ),
    http.get(`${backend}/api/cart/`, () =>
      HttpResponse.json({ sellers: [], total: "0.00", item_count: 0 }),
    ),
  );
}

describe("WishlistButton", () => {
  afterEach(() => {
    sessionStore.setAnonymous();
  });

  describe("when logged out", () => {
    beforeEach(() => {
      sessionStore.setAnonymous();
    });

    it("sends the visitor to log in and back to the product", async () => {
      respondWith(product);
      renderWithProviders(<ProductDetailView productId={9} />);

      expect(
        await screen.findByRole("link", {
          name: "Log in to save Road bike to your wishlist",
        }),
      ).toHaveAttribute("href", "/login?next=%2Fproducts%2F9");
    });
  });

  describe("when logged in", () => {
    beforeEach(() => {
      sessionStore.setAuthenticated("access");
    });

    it("saves the product and fills the heart straight away", async () => {
      let savedBody: unknown = null;
      respondWith(product);
      server.use(
        http.post(`${backend}/api/wishlist/`, async ({ request }) => {
          savedBody = await request.json();
          return HttpResponse.json({}, { status: 201 });
        }),
      );
      const { user } = renderWithProviders(<ProductDetailView productId={9} />);

      const heart = await screen.findByRole("button", { name: heartName });
      expect(heart).toHaveAttribute("aria-pressed", "false");
      await user.click(heart);

      expect(heart).toHaveAttribute("aria-pressed", "true");
      await waitFor(() => expect(savedBody).toEqual({ product: 9 }));
    });

    it("removes a saved product", async () => {
      let wasRemoved = false;
      respondWith({ ...product, is_wishlisted: true });
      server.use(
        http.delete(`${backend}/api/wishlist/9/`, () => {
          wasRemoved = true;
          return new HttpResponse(null, { status: 204 });
        }),
      );
      const { user } = renderWithProviders(<ProductDetailView productId={9} />);

      const heart = await screen.findByRole("button", { name: heartName });
      expect(heart).toHaveAttribute("aria-pressed", "true");
      await user.click(heart);

      expect(heart).toHaveAttribute("aria-pressed", "false");
      await waitFor(() => expect(wasRemoved).toBe(true));
    });

    it("puts the heart back and says so when saving fails", async () => {
      respondWith(product);
      server.use(
        http.post(`${backend}/api/wishlist/`, () =>
          HttpResponse.json(
            { product: ["This product is not available."] },
            { status: 400 },
          ),
        ),
      );
      const { user } = renderWithProviders(<ProductDetailView productId={9} />);

      await user.click(await screen.findByRole("button", { name: heartName }));

      expect(await screen.findByRole("alert")).toHaveTextContent(
        "Wishlist didn't update. Try again.",
      );
      expect(screen.getByRole("button", { name: heartName })).toHaveAttribute(
        "aria-pressed",
        "false",
      );
    });

    it("has no heart on the user's own product", async () => {
      respondWith(product, "ali");
      renderWithProviders(<ProductDetailView productId={9} />);

      expect(
        await screen.findByRole("link", { name: /Edit your product/ }),
      ).toBeInTheDocument();
      expect(screen.queryByRole("button", { name: heartName })).toBeNull();
    });

    it("hides the heart until the logged-in copy of the product arrives", async () => {
      const queryClient = createQueryClient();
      queryClient.setQueryData(productQueryOptions(9).queryKey, product);
      queryClient.setQueryData(myProfileQueryKey, {
        email: "saad@example.com",
        username: "saad",
        date_joined: "2026-01-15T10:00:00Z",
      });
      respondWith({ ...product, is_wishlisted: true });
      server.use(
        http.get(`${backend}/api/products/9/`, async () => {
          await delay(100);
          return HttpResponse.json({ ...product, is_wishlisted: true });
        }),
      );
      renderWithProviders(<ProductDetailView productId={9} />, queryClient);

      expect(
        screen.getByRole("heading", { level: 1, name: "Road bike" }),
      ).toBeInTheDocument();
      expect(screen.queryByRole("button", { name: heartName })).toBeNull();
      expect(
        await screen.findByRole("button", { name: heartName }),
      ).toHaveAttribute("aria-pressed", "true");
    });

    it("ignores a second tap while the first save is still running", async () => {
      let saveRequests = 0;
      respondWith(product);
      server.use(
        http.post(`${backend}/api/wishlist/`, async () => {
          saveRequests += 1;
          await delay(100);
          return HttpResponse.json({}, { status: 201 });
        }),
      );
      const { user } = renderWithProviders(<ProductDetailView productId={9} />);

      const heart = await screen.findByRole("button", { name: heartName });
      await user.click(heart);
      await user.click(heart);

      expect(heart).toHaveAttribute("aria-pressed", "true");
      await waitFor(() => expect(heart).not.toHaveAttribute("aria-disabled"));
      expect(saveRequests).toBe(1);
    });

    it("still shows the heart when the profile doesn't load", async () => {
      respondWith(product);
      server.use(
        http.get(`${backend}/api/users/me/`, () =>
          HttpResponse.json({ detail: "Server error." }, { status: 500 }),
        ),
      );
      renderWithProviders(<ProductDetailView productId={9} />);

      expect(
        await screen.findByRole(
          "button",
          { name: heartName },
          { timeout: 6000 },
        ),
      ).toBeInTheDocument();
    }, 10_000);
  });
});
