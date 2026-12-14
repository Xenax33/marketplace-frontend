import { z } from "zod";

import { priceSchema } from "@/lib/price";
import type { MyListing } from "@/lib/queries/my-listings";

function quantitySchema(minimum: number) {
  return z
    .string()
    .trim()
    .regex(/^\d+$/, "Enter a whole number.")
    .transform(Number)
    .pipe(
      z
        .number()
        .min(
          minimum,
          minimum === 1
            ? "List at least 1 item."
            : "Quantity can't be negative.",
        ),
    );
}

export function listingFormSchema(mode: "create" | "edit") {
  return z.object({
    title: z
      .string()
      .trim()
      .min(1, "Give your listing a title.")
      .max(120, "Keep the title to 120 characters or fewer."),
    description: z.string().trim().min(1, "Describe what you're selling."),
    price: priceSchema,
    quantity: quantitySchema(mode === "create" ? 1 : 0),
    condition: z.enum(["new", "used"], { error: "Choose the condition." }),
    city: z.string().trim().min(1, "Enter the city."),
    category: z.string().min(1, "Choose a category."),
  });
}

export type ListingFormInput = z.input<ReturnType<typeof listingFormSchema>>;
export type ListingFormOutput = z.output<ReturnType<typeof listingFormSchema>>;

export const listingFields = [
  "title",
  "description",
  "price",
  "quantity",
  "condition",
  "city",
  "category",
] as const satisfies readonly (keyof ListingFormInput)[];

export const emptyListingForm: ListingFormInput = {
  title: "",
  description: "",
  price: "",
  quantity: "1",
  condition: "used",
  city: "",
  category: "",
};

export function toListingFormValues(listing: MyListing): ListingFormInput {
  return {
    title: listing.title,
    description: listing.description,
    price: listing.price,
    quantity: String(listing.quantity ?? 0),
    condition: listing.condition,
    city: listing.city,
    category: listing.category,
  };
}
