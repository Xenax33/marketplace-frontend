import {
  useInfiniteQuery,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { useIsAuthenticated } from "@/hooks/use-session-status";
import type { ProductFilters, Viewer } from "@/lib/queries/products";
import {
  productQueryOptions,
  productsFeedQueryOptions,
} from "@/lib/queries/products";

function useViewer(): Viewer {
  return useIsAuthenticated() ? "member" : "anonymous";
}

export function useProductsFeed(filters: ProductFilters = {}) {
  const queryClient = useQueryClient();
  const viewer = useViewer();
  const anonymousKey = productsFeedQueryOptions(filters).queryKey;

  const query = useInfiniteQuery({
    ...productsFeedQueryOptions(filters, viewer),
    placeholderData: (previous) =>
      previous ?? queryClient.getQueryData(anonymousKey),
  });

  return {
    ...query,
    showsWishlistState: viewer === "member" && !query.isPlaceholderData,
  };
}

export function useProduct(id: number) {
  const queryClient = useQueryClient();
  const viewer = useViewer();
  const anonymousKey = productQueryOptions(id).queryKey;

  const query = useQuery({
    ...productQueryOptions(id, viewer),
    placeholderData: () => queryClient.getQueryData(anonymousKey),
  });

  return {
    ...query,
    showsWishlistState: viewer === "member" && !query.isPlaceholderData,
  };
}
