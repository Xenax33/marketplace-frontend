import { z } from "zod";

import { priceSchema } from "@/lib/price";
import type { MyProduct } from "@/lib/queries/my-products";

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

export function productFormSchema(mode: "create" | "edit") {
  return z.object({
    title: z
      .string()
      .trim()
      .min(1, "Give your product a title.")
      .max(120, "Keep the title to 120 characters or fewer."),
    description: z.string().trim().min(1, "Describe what you're selling."),
    price: priceSchema,
    quantity: quantitySchema(mode === "create" ? 1 : 0),
    condition: z.enum(["new", "used"], { error: "Choose the condition." }),
    city: z.string().trim().min(1, "Enter the city."),
    category: z.string().min(1, "Choose a category."),
  });
}

export type ProductFormInput = z.input<ReturnType<typeof productFormSchema>>;
export type ProductFormOutput = z.output<ReturnType<typeof productFormSchema>>;

export const productFields = [
  "title",
  "description",
  "price",
  "quantity",
  "condition",
  "city",
  "category",
] as const satisfies readonly (keyof ProductFormInput)[];

export const emptyProductForm: ProductFormInput = {
  title: "",
  description: "",
  price: "",
  quantity: "1",
  condition: "used",
  city: "",
  category: "",
};

export function toProductFormValues(product: MyProduct): ProductFormInput {
  return {
    title: product.title,
    description: product.description,
    price: product.price,
    quantity: String(product.quantity ?? 0),
    condition: product.condition,
    city: product.city,
    category: product.category,
  };
}
