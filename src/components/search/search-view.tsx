"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

import { useQuery } from "@tanstack/react-query";
import { Search, SlidersHorizontal } from "lucide-react";

import { ListingFeed } from "@/components/listings/listing-feed";
import type { Refinements } from "@/components/search/filters-form";
import { FiltersForm } from "@/components/search/filters-form";
import { Button } from "@/components/ui/button";
import { Sheet } from "@/components/ui/sheet";
import { useResetOnHide } from "@/hooks/use-reset-on-hide";
import {
  countRefinements,
  definedFilters,
  parseListingFilters,
  toSearchParams,
} from "@/lib/listing-search-params";
import type { ListingFilters } from "@/lib/queries/listings";
import { categoriesQueryOptions } from "@/lib/queries/listings";

export function SearchView() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const filters = definedFilters(
    parseListingFilters(new URLSearchParams(searchParams.toString())),
  );
  const { data: categories } = useQuery(categoriesQueryOptions);
  const [isFilterSheetOpen, setIsFilterSheetOpen] = useState(false);
  const refinementCount = countRefinements(filters);

  useResetOnHide(() => setIsFilterSheetOpen(false));

  function updateFilters(changes: Partial<ListingFilters>) {
    const query = toSearchParams({ ...filters, ...changes }).toString();
    router.replace(query ? `${pathname}?${query}` : pathname, {
      scroll: false,
    });
  }

  return (
    <section className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 py-6">
      <h1 className="sr-only">Search listings</h1>
      <form
        role="search"
        className="flex gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          const query = new FormData(event.currentTarget).get("search");
          updateFilters({
            search:
              typeof query === "string" && query.trim()
                ? query.trim()
                : undefined,
          });
        }}
      >
        <label className="relative flex-1">
          <span className="sr-only">Search listings</span>
          <Search
            className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-lichen"
            aria-hidden="true"
          />
          <input
            key={filters.search ?? ""}
            type="search"
            name="search"
            defaultValue={filters.search}
            placeholder="Search bikes, phones, sofas…"
            enterKeyHint="search"
            className="h-12 w-full rounded-full border border-input bg-pine-surface/70 pr-4 pl-12 text-base text-foreground outline-none placeholder:text-lichen focus-visible:border-sprout focus-visible:ring-3 focus-visible:ring-ring/30"
          />
        </label>
        <Button
          type="button"
          variant="glass"
          className="relative h-12"
          aria-label={
            refinementCount ? `Filters, ${refinementCount} active` : "Filters"
          }
          onClick={() => setIsFilterSheetOpen(true)}
        >
          <SlidersHorizontal aria-hidden="true" />
          <span className="max-sm:sr-only">Filters</span>
          {refinementCount > 0 && (
            <span
              aria-hidden="true"
              className="flex size-5 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground tabular-nums"
            >
              {refinementCount}
            </span>
          )}
        </Button>
      </form>
      <div
        role="group"
        aria-label="Category"
        className="-mx-4 flex [scrollbar-width:none] gap-2 overflow-x-auto px-4 pb-1"
      >
        <Button
          variant={filters.category ? "glass" : "default"}
          aria-pressed={!filters.category}
          className="shrink-0"
          onClick={() => updateFilters({ category: undefined })}
        >
          All
        </Button>
        {categories?.map(({ slug, name }) => (
          <Button
            key={slug}
            variant={filters.category === slug ? "default" : "glass"}
            aria-pressed={filters.category === slug}
            className="shrink-0"
            onClick={() => updateFilters({ category: slug })}
          >
            {name}
          </Button>
        ))}
      </div>
      <ListingFeed
        filters={filters}
        showResultCount
        emptyMessage="No listings match. Try another word or fewer filters."
      />
      <Sheet
        open={isFilterSheetOpen}
        onOpenChange={setIsFilterSheetOpen}
        title="Filters"
      >
        {isFilterSheetOpen && (
          <FiltersForm
            filters={filters}
            onApply={(refinements: Refinements) => {
              updateFilters({
                min_price: undefined,
                max_price: undefined,
                city: undefined,
                condition: undefined,
                ordering: undefined,
                ...definedFilters(refinements),
              });
              setIsFilterSheetOpen(false);
            }}
          />
        )}
      </Sheet>
    </section>
  );
}
