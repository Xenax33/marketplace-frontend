import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ListingGallery } from "@/components/listings/listing-gallery";
import { renderWithProviders } from "@/test/render";

const images = [
  { id: 1, image: "https://res.cloudinary.com/demo/bike-1.jpg", position: 0 },
  { id: 2, image: "https://res.cloudinary.com/demo/bike-2.jpg", position: 1 },
];

describe("ListingGallery", () => {
  it("can be reached with the keyboard to scroll through the photos", async () => {
    const { user } = renderWithProviders(
      <ListingGallery images={images} title="Road bike" />,
    );

    await user.tab();

    expect(
      screen.getByRole("region", { name: "Photos of Road bike" }),
    ).toHaveFocus();
  });
});
