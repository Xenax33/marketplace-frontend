"use client";

import { useId } from "react";

import { useQuery } from "@tanstack/react-query";
import type { UseFormReturn } from "react-hook-form";

import type {
  ProductFormInput,
  ProductFormOutput,
} from "@/components/sell/product-form-schema";
import { Skeleton } from "@/components/ui/skeleton";
import { TextAreaField } from "@/components/ui/text-area-field";
import { TextField } from "@/components/ui/text-field";
import { conditionLabels } from "@/lib/format";
import { categoriesQueryOptions } from "@/lib/queries/products";

type ProductDetailsFieldsProps = {
  form: UseFormReturn<ProductFormInput, unknown, ProductFormOutput>;
};

const conditions = ["new", "used"] as const;

export function ProductDetailsFields({ form }: ProductDetailsFieldsProps) {
  const categoryFieldId = useId();
  const { data: categories } = useQuery(categoriesQueryOptions);
  const {
    register,
    formState: { errors },
  } = form;

  return (
    <div className="flex flex-col gap-4">
      <TextField
        label="Title"
        placeholder="iPhone 13, 128 GB"
        maxLength={120}
        error={errors.title?.message}
        {...register("title")}
      />
      <TextAreaField
        label="Description"
        rows={5}
        placeholder="Condition, age, what's included, reason for selling."
        error={errors.description?.message}
        {...register("description")}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          label="Price (USD)"
          inputMode="decimal"
          placeholder="1,200"
          error={errors.price?.message}
          {...register("price")}
        />
        <TextField
          label="Quantity"
          inputMode="numeric"
          error={errors.quantity?.message}
          {...register("quantity")}
        />
      </div>
      <fieldset className="flex flex-col gap-1.5">
        <legend className="mb-1.5 text-sm font-medium">Condition</legend>
        <div className="flex gap-2">
          {conditions.map((condition) => (
            <label
              key={condition}
              className="inline-flex min-h-11 cursor-pointer items-center rounded-full border border-input px-5 font-medium transition-colors has-checked:border-primary has-checked:bg-primary has-checked:text-primary-foreground has-focus-visible:ring-3 has-focus-visible:ring-ring/50"
            >
              <input
                type="radio"
                value={condition}
                className="sr-only"
                {...register("condition")}
              />
              {conditionLabels[condition]}
            </label>
          ))}
        </div>
        {errors.condition && (
          <p className="text-sm text-destructive">{errors.condition.message}</p>
        )}
      </fieldset>
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          label="City"
          autoComplete="address-level2"
          error={errors.city?.message}
          {...register("city")}
        />
        <div className="flex flex-col gap-1.5">
          <label htmlFor={categoryFieldId} className="text-sm font-medium">
            Category
          </label>
          {categories ? (
            <select
              id={categoryFieldId}
              aria-invalid={errors.category ? true : undefined}
              className="h-12 rounded-field border border-input bg-pine-surface/70 px-4 text-base text-foreground outline-none focus-visible:border-sprout focus-visible:ring-3 focus-visible:ring-ring/30 aria-invalid:border-destructive"
              {...register("category")}
            >
              <option value="">Choose a category</option>
              {categories.map(({ slug, name }) => (
                <option key={slug} value={slug}>
                  {name}
                </option>
              ))}
            </select>
          ) : (
            <Skeleton className="h-12 rounded-field" />
          )}
          {errors.category && (
            <p className="text-sm text-destructive">
              {errors.category.message}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
