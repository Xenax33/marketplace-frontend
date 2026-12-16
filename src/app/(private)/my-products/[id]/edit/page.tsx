import type { Metadata } from "next";
import { Suspense } from "react";

import {
  EditProduct,
  EditProductSkeleton,
} from "@/components/sell/edit-product";

export const metadata: Metadata = { title: "Edit product" };

async function EditProductForParams({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return <EditProduct productId={Number(id)} />;
}

export default function EditProductPage({
  params,
}: PageProps<"/my-products/[id]/edit">) {
  return (
    <section className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-4 py-8">
      <Suspense fallback={<EditProductSkeleton />}>
        <EditProductForParams params={params} />
      </Suspense>
    </section>
  );
}
