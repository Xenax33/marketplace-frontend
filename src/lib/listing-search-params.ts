import type { ListingFilters } from "@/lib/queries/listings";

export const sortOptions = [
  { value: "-created_at", label: "Newest first" },
  { value: "price", label: "Price: low to high" },
  { value: "-price", label: "Price: high to low" },
  { value: "created_at", label: "Oldest first" },
] as const;

const sortValues = new Set<string>(sortOptions.map(({ value }) => value));

function text(params: URLSearchParams, name: string) {
  const value = params.get(name)?.trim();

  return value ? value : undefined;
}

function positiveNumber(params: URLSearchParams, name: string) {
  const value = Number(params.get(name));

  return params.has(name) && Number.isFinite(value) && value >= 0
    ? value
    : undefined;
}

export function parseListingFilters(params: URLSearchParams): ListingFilters {
  const condition = params.get("condition");
  const ordering = params.get("ordering");

  return {
    search: text(params, "search"),
    category: text(params, "category"),
    city: text(params, "city"),
    min_price: positiveNumber(params, "min_price"),
    max_price: positiveNumber(params, "max_price"),
    condition:
      condition === "new" || condition === "used" ? condition : undefined,
    ordering: ordering && sortValues.has(ordering) ? ordering : undefined,
  };
}

export function toSearchParams(filters: ListingFilters) {
  const params = new URLSearchParams();

  for (const [name, value] of Object.entries(filters)) {
    if (value !== undefined && value !== "") {
      params.set(name, String(value));
    }
  }

  return params;
}

export function definedFilters(filters: ListingFilters): ListingFilters {
  return Object.fromEntries(
    Object.entries(filters).filter(([, value]) => value !== undefined),
  );
}

export function countRefinements({
  min_price,
  max_price,
  city,
  condition,
  ordering,
}: ListingFilters) {
  return [
    min_price !== undefined || max_price !== undefined,
    city,
    condition,
    ordering,
  ].filter(Boolean).length;
}
