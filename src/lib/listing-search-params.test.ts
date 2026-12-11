import { describe, expect, it } from "vitest";

import {
  countRefinements,
  definedFilters,
  parseListingFilters,
  toSearchParams,
} from "@/lib/listing-search-params";

describe("parseListingFilters", () => {
  it("reads every supported filter from the URL", () => {
    const filters = parseListingFilters(
      new URLSearchParams(
        "search=bike&category=sports-hobbies&city=Lahore&min_price=50&max_price=500&condition=used&ordering=price",
      ),
    );

    expect(filters).toEqual({
      search: "bike",
      category: "sports-hobbies",
      city: "Lahore",
      min_price: 50,
      max_price: 500,
      condition: "used",
      ordering: "price",
    });
  });

  it("drops values the API would reject", () => {
    const filters = definedFilters(
      parseListingFilters(
        new URLSearchParams(
          "condition=broken&min_price=abc&max_price=-5&ordering=random&search=%20%20",
        ),
      ),
    );

    expect(filters).toEqual({});
  });
});

describe("toSearchParams", () => {
  it("writes only filters that are set", () => {
    expect(
      toSearchParams({
        search: "bike",
        category: undefined,
        min_price: 0,
      }).toString(),
    ).toBe("search=bike&min_price=0");
  });
});

describe("countRefinements", () => {
  it("counts a price range once and ignores search and category", () => {
    expect(
      countRefinements({
        search: "bike",
        category: "electronics",
        min_price: 10,
        max_price: 99,
        condition: "new",
      }),
    ).toBe(2);
  });
});
