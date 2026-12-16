import { notFound } from "next/navigation";
import { Suspense } from "react";

import { dehydrate, HydrationBoundary } from "@tanstack/react-query";

import {
  ProductDetailSkeleton,
  ProductDetailView,
} from "@/components/products/product-detail-view";
import { ApiError } from "@/lib/api/api-error";
import { productQueryOptions } from "@/lib/queries/products";
import { createQueryClient } from "@/lib/queries/query-client";

async function PrefetchedProductDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const productId = Number((await params).id);

  if (!Number.isInteger(productId) || productId < 1) {
    notFound();
  }

  const queryClient = createQueryClient();

  try {
    await queryClient.fetchQuery({
      ...productQueryOptions(productId),
      retry: false,
    });
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      notFound();
    }
  }

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <ProductDetailView productId={productId} />
    </HydrationBoundary>
  );
}

export default function ProductPage({ params }: PageProps<"/products/[id]">) {
  return (
    <section className="mx-auto flex w-full max-w-6xl flex-col px-4 py-6">
      <Suspense fallback={<ProductDetailSkeleton />}>
        <PrefetchedProductDetail params={params} />
      </Suspense>
    </section>
  );
}
