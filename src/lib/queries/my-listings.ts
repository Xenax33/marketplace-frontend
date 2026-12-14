import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { useIsAuthenticated } from "@/hooks/use-session-status";
import { unwrap } from "@/lib/api/api-error";
import { api } from "@/lib/api/client";
import { toFormData } from "@/lib/api/form-data";
import type { components } from "@/lib/api/schema";
import { nextPageNumber } from "@/lib/queries/listings";

export type ListingStatus = components["schemas"]["ListingStatusEnum"];
export type MyListing = Omit<components["schemas"]["MyListing"], "status"> & {
  status?: ListingStatus;
};
export type NewListing = components["schemas"]["MyListingRequest"];
export type ListingChanges = components["schemas"]["PatchedMyListingRequest"];
export type ListingImage = components["schemas"]["ListingImage"];

export const myListingsQueryKey = ["my-listings"] as const;

function myListingQueryKey(id: number) {
  return [...myListingsQueryKey, "detail", id] as const;
}

export function useMyListings(status?: ListingStatus) {
  const isAuthenticated = useIsAuthenticated();

  return useInfiniteQuery({
    queryKey: [...myListingsQueryKey, "list", status ?? "all"],
    queryFn: ({ pageParam }) =>
      unwrap(
        api.GET("/api/my-listings/", {
          params: { query: { status, page: pageParam } },
        }),
      ),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => nextPageNumber(lastPage.next),
    enabled: isAuthenticated,
  });
}

export function useMyListing(id: number) {
  const isAuthenticated = useIsAuthenticated();

  return useQuery({
    queryKey: myListingQueryKey(id),
    queryFn: (): Promise<MyListing> =>
      unwrap(api.GET("/api/my-listings/{id}/", { params: { path: { id } } })),
    enabled: isAuthenticated,
  });
}

export function useRefreshListings() {
  const queryClient = useQueryClient();

  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: myListingsQueryKey }),
      queryClient.invalidateQueries({ queryKey: ["listings"] }),
    ]);
}

export function useCreateListing() {
  return useMutation({
    mutationFn: (listing: NewListing): Promise<MyListing> =>
      unwrap(api.POST("/api/my-listings/", { body: listing })),
  });
}

export function useUpdateListing() {
  const refreshListings = useRefreshListings();

  return useMutation({
    mutationFn: ({
      id,
      changes,
    }: {
      id: number;
      changes: ListingChanges;
    }): Promise<MyListing> =>
      unwrap(
        api.PATCH("/api/my-listings/{id}/", {
          params: { path: { id } },
          body: changes,
        }),
      ),
    onSuccess: refreshListings,
  });
}

export function useDeleteListing() {
  const refreshListings = useRefreshListings();

  return useMutation({
    mutationFn: (id: number) =>
      unwrap(
        api.DELETE("/api/my-listings/{id}/", { params: { path: { id } } }),
      ),
    onSuccess: refreshListings,
  });
}

export function uploadListingImage({
  listingId,
  file,
  position,
}: {
  listingId: number;
  file: File;
  position?: number;
}) {
  return unwrap(
    api.POST("/api/my-listings/{listing_pk}/images/", {
      params: { path: { listing_pk: listingId } },
      body: { image: file, position },
      bodySerializer: toFormData,
    }),
  );
}

export function useUploadListingImage() {
  const refreshListings = useRefreshListings();

  return useMutation({
    mutationFn: uploadListingImage,
    onSuccess: refreshListings,
  });
}

export function useDeleteListingImage() {
  const refreshListings = useRefreshListings();

  return useMutation({
    mutationFn: ({
      listingId,
      imageId,
    }: {
      listingId: number;
      imageId: number;
    }) =>
      unwrap(
        api.DELETE("/api/my-listings/{listing_pk}/images/{id}/", {
          params: { path: { listing_pk: listingId, id: imageId } },
        }),
      ),
    onSuccess: refreshListings,
  });
}

export function useReorderListingImages() {
  const refreshListings = useRefreshListings();

  return useMutation({
    mutationFn: ({
      listingId,
      orderedImages,
    }: {
      listingId: number;
      orderedImages: ListingImage[];
    }) =>
      Promise.all(
        orderedImages
          .map((image, index) => ({ image, index }))
          .filter(({ image, index }) => image.position !== index)
          .map(({ image, index }) =>
            unwrap(
              api.PATCH("/api/my-listings/{listing_pk}/images/{id}/", {
                params: { path: { listing_pk: listingId, id: image.id } },
                body: { position: index },
              }),
            ),
          ),
      ),
    onSuccess: refreshListings,
  });
}
