import { screen, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { SearchView } from "@/components/search/search-view";
import { server } from "@/test/msw/server";
import { renderWithProviders } from "@/test/render";

const navigation = vi.hoisted(() => ({
  replace: vi.fn(),
  query: "",
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: navigation.replace }),
  usePathname: () => "/search",
  useSearchParams: () => new URLSearchParams(navigation.query),
}));

const backend = "http://localhost:8000";

describe("SearchView", () => {
  let requestedQuery = "";

  beforeEach(() => {
    navigation.replace.mockClear();
    navigation.query = "";
    requestedQuery = "";
    server.use(
      http.get(`${backend}/api/products/categories/`, () =>
        HttpResponse.json([
          { name: "Electronics", slug: "electronics" },
          { name: "Vehicles", slug: "vehicles" },
        ]),
      ),
      http.get(`${backend}/api/products/`, ({ request }) => {
        requestedQuery = new URL(request.url).search;
        return HttpResponse.json({ count: 0, next: null, results: [] });
      }),
    );
  });

  it("sends the filters in the URL to the API", async () => {
    navigation.query = "search=bike&condition=used";
    renderWithProviders(<SearchView />);

    await screen.findByText(/No products match/);
    const sent = new URLSearchParams(requestedQuery);
    expect(sent.get("search")).toBe("bike");
    expect(sent.get("condition")).toBe("used");
  });

  it("puts a submitted search into the URL", async () => {
    const { user } = renderWithProviders(<SearchView />);

    await user.type(
      screen.getByRole("searchbox", { name: "Search products" }),
      "road bike{Enter}",
    );

    expect(navigation.replace).toHaveBeenCalledWith(
      "/search?search=road+bike",
      { scroll: false },
    );
  });

  it("keeps the search when a category is picked", async () => {
    navigation.query = "search=bike";
    const { user } = renderWithProviders(<SearchView />);

    await user.click(await screen.findByRole("button", { name: "Vehicles" }));

    expect(navigation.replace).toHaveBeenCalledWith(
      "/search?search=bike&category=vehicles",
      { scroll: false },
    );
  });

  it("applies filters from the sheet and shows how many are active", async () => {
    const { user } = renderWithProviders(<SearchView />);

    await user.click(screen.getByRole("button", { name: "Filters" }));
    await user.type(await screen.findByLabelText("Min price (USD)"), "100");
    await user.type(screen.getByLabelText("Max price (USD)"), "1,500");
    await user.click(screen.getByRole("radio", { name: "New" }));
    await user.selectOptions(
      screen.getByLabelText("Sort by"),
      "Price: low to high",
    );
    await user.click(screen.getByRole("button", { name: "Show results" }));

    await waitFor(() => expect(navigation.replace).toHaveBeenCalled());
    const [url] = navigation.replace.mock.calls[0] as [string];
    expect(Object.fromEntries(new URL(url, "http://x").searchParams)).toEqual({
      min_price: "100",
      max_price: "1500",
      condition: "new",
      ordering: "price",
    });
  });

  it("rejects a maximum below the minimum", async () => {
    const { user } = renderWithProviders(<SearchView />);

    await user.click(screen.getByRole("button", { name: "Filters" }));
    await user.type(await screen.findByLabelText("Min price (USD)"), "500");
    await user.type(screen.getByLabelText("Max price (USD)"), "100");
    await user.click(screen.getByRole("button", { name: "Show results" }));

    expect(
      await screen.findByText("The maximum must be at least the minimum."),
    ).toBeInTheDocument();
    expect(navigation.replace).not.toHaveBeenCalled();
  });

  it("labels the filter button with the active filter count", () => {
    navigation.query = "condition=new&city=Lahore";
    renderWithProviders(<SearchView />);

    expect(
      screen.getByRole("button", { name: "Filters, 2 active" }),
    ).toBeInTheDocument();
  });
});
