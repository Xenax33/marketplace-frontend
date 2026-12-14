"use client";

import { useId } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/text-field";
import { conditionLabels } from "@/lib/format";
import { sortOptions } from "@/lib/listing-search-params";
import type { ListingFilters } from "@/lib/queries/listings";

const optionalAmount = z
  .string()
  .trim()
  .transform((value) => value.replace(/[\s,$]/g, ""))
  .refine((value) => value === "" || /^\d+(\.\d{1,2})?$/.test(value), {
    message: "Enter an amount like 500 or 1,200.",
  })
  .transform((value) => (value === "" ? undefined : Number(value)));

const filtersFormSchema = z
  .object({
    min_price: optionalAmount,
    max_price: optionalAmount,
    city: z
      .string()
      .trim()
      .transform((value) => value || undefined),
    condition: z.enum(["", "new", "used"]),
    ordering: z.string(),
  })
  .refine(
    ({ min_price, max_price }) =>
      min_price === undefined ||
      max_price === undefined ||
      min_price <= max_price,
    {
      message: "The maximum must be at least the minimum.",
      path: ["max_price"],
    },
  );

type FiltersFormInput = z.input<typeof filtersFormSchema>;
type FiltersFormOutput = z.output<typeof filtersFormSchema>;

export type Refinements = Pick<
  ListingFilters,
  "min_price" | "max_price" | "city" | "condition" | "ordering"
>;

function toFormValues(filters: ListingFilters): FiltersFormInput {
  return {
    min_price: filters.min_price?.toString() ?? "",
    max_price: filters.max_price?.toString() ?? "",
    city: filters.city ?? "",
    condition: filters.condition ?? "",
    ordering: filters.ordering ?? "-created_at",
  };
}

type FiltersFormProps = {
  filters: ListingFilters;
  onApply: (refinements: Refinements) => void;
};

export function FiltersForm({ filters, onApply }: FiltersFormProps) {
  const sortFieldId = useId();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FiltersFormInput, unknown, FiltersFormOutput>({
    resolver: zodResolver(filtersFormSchema),
    defaultValues: toFormValues(filters),
  });

  function apply({ condition, ordering, ...values }: FiltersFormOutput) {
    onApply({
      ...values,
      condition: condition || undefined,
      ordering: ordering === "-created_at" ? undefined : ordering,
    });
  }

  return (
    <form
      noValidate
      onSubmit={(event) => void handleSubmit(apply)(event)}
      className="flex flex-col gap-5"
    >
      <div className="grid grid-cols-2 gap-3">
        <TextField
          label="Min price (USD)"
          inputMode="decimal"
          placeholder="0"
          error={errors.min_price?.message}
          {...register("min_price")}
        />
        <TextField
          label="Max price (USD)"
          inputMode="decimal"
          placeholder="Any"
          error={errors.max_price?.message}
          {...register("max_price")}
        />
      </div>
      <TextField
        label="City"
        autoComplete="address-level2"
        placeholder="Any city"
        {...register("city")}
      />
      <fieldset className="flex flex-col gap-1.5">
        <legend className="mb-1.5 text-sm font-medium">Condition</legend>
        <div className="flex flex-wrap gap-2">
          {(["", "new", "used"] as const).map((condition) => (
            <label
              key={condition || "any"}
              className="inline-flex min-h-11 cursor-pointer items-center rounded-full border border-input px-5 font-medium transition-colors has-checked:border-primary has-checked:bg-primary has-checked:text-primary-foreground has-focus-visible:ring-3 has-focus-visible:ring-ring/50"
            >
              <input
                type="radio"
                value={condition}
                className="sr-only"
                {...register("condition")}
              />
              {condition ? conditionLabels[condition] : "Any"}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="flex flex-col gap-1.5">
        <label htmlFor={sortFieldId} className="text-sm font-medium">
          Sort by
        </label>
        <select
          id={sortFieldId}
          className="h-12 rounded-field border border-input bg-pine-surface/70 px-4 text-base text-foreground outline-none focus-visible:border-sprout focus-visible:ring-3 focus-visible:ring-ring/30"
          {...register("ordering")}
        >
          {sortOptions.map(({ value, label }) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>
      <div className="flex gap-3">
        <Button
          type="button"
          variant="ghost"
          size="lg"
          onClick={() => reset(toFormValues({}))}
        >
          Reset
        </Button>
        <Button type="submit" size="lg" className="flex-1">
          Show results
        </Button>
      </div>
    </form>
  );
}
