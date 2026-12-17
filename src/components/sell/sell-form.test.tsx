import { fireEvent, screen, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { SellForm } from "@/components/sell/sell-form";
import { sessionStore } from "@/lib/session/session-store";
import { server } from "@/test/msw/server";
import { renderWithProviders } from "@/test/render";

const router = vi.hoisted(() => ({ push: vi.fn() }));

vi.mock("next/navigation", () => ({ useRouter: () => router }));

const backend = "http://localhost:8000";

async function fillDetails(
  user: ReturnType<typeof renderWithProviders>["user"],
) {
  await user.type(screen.getByLabelText("Title"), "Road bike");
  await user.type(screen.getByLabelText("Description"), "Aluminium frame.");
  await user.type(screen.getByLabelText("Price (USD)"), "1,200");
  await user.type(screen.getByLabelText("City"), "Lahore");
  await user.selectOptions(
    screen.getByLabelText("Category"),
    await screen.findByRole("option", { name: "Sports & Hobbies" }),
  );
}

describe("SellForm", () => {
  beforeEach(() => {
    router.push.mockClear();
    sessionStore.setAuthenticated("access");
    server.use(
      http.get(`${backend}/api/products/categories/`, () =>
        HttpResponse.json([
          { name: "Sports & Hobbies", slug: "sports-hobbies" },
        ]),
      ),
    );
  });

  afterEach(() => {
    sessionStore.setAnonymous();
  });

  it("requires at least one photo", async () => {
    const { user } = renderWithProviders(<SellForm />);

    await fillDetails(user);
    await user.click(screen.getByRole("button", { name: "Publish product" }));

    expect(
      await screen.findByText("Add at least one photo."),
    ).toBeInTheDocument();
  });

  it("creates the product, uploads photos in order, then opens it", async () => {
    let createdBody: unknown = null;
    const uploadedPositions: string[] = [];
    server.use(
      http.post(`${backend}/api/products/my-products/`, async ({ request }) => {
        createdBody = await request.json();
        return HttpResponse.json(
          {
            id: 31,
            title: "Road bike",
            description: "Aluminium frame.",
            price: "1200.00",
            quantity: 1,
            condition: "used",
            city: "Lahore",
            category: "sports-hobbies",
            status: "active",
            images: [],
            created_at: "2026-12-11T10:00:00Z",
            updated_at: "2026-12-11T10:00:00Z",
          },
          { status: 201 },
        );
      }),
      http.post(
        `${backend}/api/products/my-products/31/images/`,
        async ({ request }) => {
          const body = await request.text();
          const position = /name="position"\r\n\r\n(\d+)/.exec(body)?.[1];
          uploadedPositions.push(position ?? "missing");
          return HttpResponse.json(
            {
              id: 1,
              image: "http://localhost:8000/media/products/1.png",
              position: 0,
            },
            { status: 201 },
          );
        },
      ),
    );
    const { user } = renderWithProviders(<SellForm />);

    await user.upload(screen.getByLabelText("Add photos"), [
      new File(["a"], "front.png", { type: "image/png" }),
      new File(["b"], "side.png", { type: "image/png" }),
    ]);
    await fillDetails(user);
    await user.click(screen.getByRole("button", { name: "Publish product" }));

    await waitFor(() =>
      expect(router.push).toHaveBeenCalledWith("/products/31"),
    );
    expect(createdBody).toEqual({
      title: "Road bike",
      description: "Aluminium frame.",
      price: "1200.00",
      quantity: 1,
      condition: "used",
      city: "Lahore",
      category: "sports-hobbies",
    });
    expect(uploadedPositions.toSorted()).toEqual(["0", "1"]);
  });

  it("rejects files that aren't images, even when the picker allows them", async () => {
    renderWithProviders(<SellForm />);

    fireEvent.change(screen.getByLabelText("Add photos"), {
      target: {
        files: [new File(["%PDF"], "invoice.pdf", { type: "application/pdf" })],
      },
    });

    expect(
      await screen.findByText("Upload a JPEG, PNG or WebP image."),
    ).toBeInTheDocument();
  });
});
