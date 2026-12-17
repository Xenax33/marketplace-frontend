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
import { nextPageNumber } from "@/lib/queries/products";

export type ProductStatus = components["schemas"]["ProductStatusEnum"];
export type MyProduct = components["schemas"]["MyProduct"];
export type NewProduct = components["schemas"]["MyProductRequest"];
export type ProductChanges = components["schemas"]["PatchedMyProductRequest"];
export type ProductImage = components["schemas"]["ProductImage"];

export const myProductsQueryKey = ["my-products"] as const;

function myProductQueryKey(id: number) {
  return [...myProductsQueryKey, "detail", id] as const;
}

export function useMyProducts(status?: ProductStatus) {
  const isAuthenticated = useIsAuthenticated();

  return useInfiniteQuery({
    queryKey: [...myProductsQueryKey, "list", status ?? "all"],
    queryFn: ({ pageParam }) =>
      unwrap(
        api.GET("/api/products/my-products/", {
          params: { query: { status, page: pageParam } },
        }),
      ),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => nextPageNumber(lastPage.next),
    enabled: isAuthenticated,
  });
}

export function useMyProduct(id: number) {
  const isAuthenticated = useIsAuthenticated();

  return useQuery({
    queryKey: myProductQueryKey(id),
    queryFn: (): Promise<MyProduct> =>
      unwrap(
        api.GET("/api/products/my-products/{id}/", {
          params: { path: { id } },
        }),
      ),
    enabled: isAuthenticated,
  });
}

export function useRefreshProducts() {
  const queryClient = useQueryClient();

  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: myProductsQueryKey }),
      queryClient.invalidateQueries({ queryKey: ["products"] }),
    ]);
}

export function useCreateProduct() {
  return useMutation({
    mutationFn: (product: NewProduct): Promise<MyProduct> =>
      unwrap(api.POST("/api/products/my-products/", { body: product })),
  });
}

export function useUpdateProduct() {
  const refreshProducts = useRefreshProducts();

  return useMutation({
    mutationFn: ({
      id,
      changes,
    }: {
      id: number;
      changes: ProductChanges;
    }): Promise<MyProduct> =>
      unwrap(
        api.PATCH("/api/products/my-products/{id}/", {
          params: { path: { id } },
          body: changes,
        }),
      ),
    onSuccess: refreshProducts,
  });
}

export function useDeleteProduct() {
  const refreshProducts = useRefreshProducts();

  return useMutation({
    mutationFn: (id: number) =>
      unwrap(
        api.DELETE("/api/products/my-products/{id}/", {
          params: { path: { id } },
        }),
      ),
    onSuccess: refreshProducts,
  });
}

export function uploadProductImage({
  productId,
  file,
  position,
}: {
  productId: number;
  file: File;
  position?: number;
}) {
  return unwrap(
    api.POST("/api/products/my-products/{product_pk}/images/", {
      params: { path: { product_pk: productId } },
      body: { image: file, position },
      bodySerializer: toFormData,
    }),
  );
}

export function useUploadProductImage() {
  const refreshProducts = useRefreshProducts();

  return useMutation({
    mutationFn: uploadProductImage,
    onSuccess: refreshProducts,
  });
}

export function useDeleteProductImage() {
  const refreshProducts = useRefreshProducts();

  return useMutation({
    mutationFn: ({
      productId,
      imageId,
    }: {
      productId: number;
      imageId: number;
    }) =>
      unwrap(
        api.DELETE("/api/products/my-products/{product_pk}/images/{id}/", {
          params: { path: { product_pk: productId, id: imageId } },
        }),
      ),
    onSuccess: refreshProducts,
  });
}

export function useReorderProductImages() {
  const refreshProducts = useRefreshProducts();

  return useMutation({
    mutationFn: ({
      productId,
      orderedImages,
    }: {
      productId: number;
      orderedImages: ProductImage[];
    }) =>
      Promise.all(
        orderedImages
          .map((image, index) => ({ image, index }))
          .filter(({ image, index }) => image.position !== index)
          .map(({ image, index }) =>
            unwrap(
              api.PATCH("/api/products/my-products/{product_pk}/images/{id}/", {
                params: { path: { product_pk: productId, id: image.id } },
                body: { position: index },
              }),
            ),
          ),
      ),
    onSuccess: refreshProducts,
  });
}
