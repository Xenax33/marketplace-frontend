"use client";

import { useState } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import { Check } from "lucide-react";
import { useForm } from "react-hook-form";

import { ProductDetailsFields } from "@/components/sell/product-details-fields";
import type {
  ProductFormInput,
  ProductFormOutput,
} from "@/components/sell/product-form-schema";
import {
  productFields,
  productFormSchema,
  toProductFormValues,
} from "@/components/sell/product-form-schema";
import { Button } from "@/components/ui/button";
import { FormAlert } from "@/components/ui/form-alert";
import { applyMutationError } from "@/lib/forms/apply-api-errors";
import { dirtyValues } from "@/lib/forms/dirty-values";
import type { MyProduct } from "@/lib/queries/my-products";
import { useUpdateProduct } from "@/lib/queries/my-products";

export function EditProductForm({ product }: { product: MyProduct }) {
  const updateProduct = useUpdateProduct();
  const [savedMessage, setSavedMessage] = useState<string>();
  const form = useForm<ProductFormInput, unknown, ProductFormOutput>({
    resolver: zodResolver(productFormSchema("edit")),
    defaultValues: toProductFormValues(product),
  });
  const {
    handleSubmit,
    reset,
    setError,
    formState: { errors, isDirty, isSubmitting, dirtyFields },
  } = form;

  async function saveChanges(values: ProductFormOutput) {
    setSavedMessage(undefined);

    try {
      const saved = await updateProduct.mutateAsync({
        id: product.id,
        changes: dirtyValues(values, dirtyFields),
      });
      reset(toProductFormValues(saved));
      setSavedMessage("Changes saved.");
    } catch (error) {
      applyMutationError(setError, error, productFields);
    }
  }

  return (
    <form
      noValidate
      onSubmit={(event) => void handleSubmit(saveChanges)(event)}
      className="flex flex-col gap-6"
    >
      <h2 className="text-xl font-bold">Details</h2>
      <ProductDetailsFields form={form} />
      <FormAlert message={errors.root?.serverError?.message} />
      <div className="flex items-center gap-3">
        <Button type="submit" size="lg" disabled={!isDirty || isSubmitting}>
          {isSubmitting ? "Saving…" : "Save changes"}
        </Button>
        {savedMessage && !isDirty && (
          <p
            role="status"
            className="inline-flex items-center gap-1.5 text-sm text-sprout"
          >
            <Check className="size-4" aria-hidden="true" />
            {savedMessage}
          </p>
        )}
      </div>
    </form>
  );
}
