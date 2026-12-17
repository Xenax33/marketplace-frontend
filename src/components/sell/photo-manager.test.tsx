import { screen, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { PhotoManager } from "@/components/sell/photo-manager";
import type { MyProduct } from "@/lib/queries/my-products";
import { sessionStore } from "@/lib/session/session-store";
import { server } from "@/test/msw/server";
import { renderWithProviders } from "@/test/render";

const imagesUrl = "http://localhost:8000/api/products/my-products/31/images";

const product: MyProduct = {
  id: 31,
  title: "Road bike",
  description: "Aluminium frame.",
  price: "1200.00",
  quantity: 1,
  condition: "used",
  city: "Lahore",
  category: "sports-hobbies",
  status: "active",
  images: [
    {
      id: 10,
      image: "http://localhost:8000/media/products/front.png",
      position: 0,
    },
    {
      id: 11,
      image: "http://localhost:8000/media/products/side.png",
      position: 1,
    },
    {
      id: 12,
      image: "http://localhost:8000/media/products/back.png",
      position: 2,
    },
  ],
  created_at: "2026-12-11T10:00:00Z",
  updated_at: "2026-12-11T10:00:00Z",
};

describe("PhotoManager", () => {
  beforeEach(() => {
    sessionStore.setAuthenticated("access");
  });

  afterEach(() => {
    sessionStore.setAnonymous();
  });

  it("renumbers only the photos whose position changes", async () => {
    const patches = new Map<string, unknown>();
    server.use(
      http.patch(`${imagesUrl}/:imageId/`, async ({ request, params }) => {
        patches.set(String(params.imageId), await request.json());
        return HttpResponse.json({ id: Number(params.imageId), position: 0 });
      }),
    );
    const { user } = renderWithProviders(<PhotoManager product={product} />);

    await user.click(
      screen.getByRole("button", { name: "Move photo 2 earlier" }),
    );

    await waitFor(() => expect(patches.size).toBe(2));
    expect(Object.fromEntries(patches)).toEqual({
      "11": { position: 0 },
      "10": { position: 1 },
    });
  });

  it("keeps the last photo", () => {
    renderWithProviders(
      <PhotoManager
        product={{ ...product, images: product.images.slice(0, 1) }}
      />,
    );

    expect(
      screen.getByRole("button", { name: "Delete photo 1" }),
    ).toBeDisabled();
  });
});
