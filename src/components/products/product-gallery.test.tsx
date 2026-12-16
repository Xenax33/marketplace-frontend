import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ProductGallery } from "@/components/products/product-gallery";
import { renderWithProviders } from "@/test/render";

const images = [
  {
    id: 1,
    image: "http://localhost:8000/media/products/bike-1.jpg",
    position: 0,
  },
  {
    id: 2,
    image: "http://localhost:8000/media/products/bike-2.jpg",
    position: 1,
  },
];

describe("ProductGallery", () => {
  it("can be reached with the keyboard to scroll through the photos", async () => {
    const { user } = renderWithProviders(
      <ProductGallery images={images} title="Road bike" />,
    );

    await user.tab();

    expect(
      screen.getByRole("region", { name: "Photos of Road bike" }),
    ).toHaveFocus();
  });
});
