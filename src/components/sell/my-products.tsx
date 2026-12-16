"use client";

import Link from "next/link";
import { useState } from "react";

import { Plus, Store } from "lucide-react";

import { PageHeader } from "@/components/layout/page-header";
import { MyProductRow } from "@/components/sell/my-product-row";
import { Button, buttonVariants } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { FormAlert } from "@/components/ui/form-alert";
import { Skeleton } from "@/components/ui/skeleton";
import { useResetOnHide } from "@/hooks/use-reset-on-hide";
import { genericErrorMessage } from "@/lib/forms/apply-api-errors";
import type { MyProduct, ProductStatus } from "@/lib/queries/my-products";
import {
  useDeleteProduct,
  useMyProducts,
  useUpdateProduct,
} from "@/lib/queries/my-products";

const tabs: { label: string; status?: ProductStatus }[] = [
  { label: "All" },
  { label: "Active", status: "active" },
  { label: "Hidden", status: "hidden" },
  { label: "Sold out", status: "sold_out" },
];

export function MyProducts() {
  const [status, setStatus] = useState<ProductStatus>();
  const [pendingDelete, setPendingDelete] = useState<MyProduct | null>(null);
  const {
    data,
    isError,
    refetch,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
  } = useMyProducts(status);
  const updateProduct = useUpdateProduct();
  const deleteProduct = useDeleteProduct();

  useResetOnHide(() => setPendingDelete(null));

  const products = data?.pages.flatMap((page) => page.results);
  const updatingId = updateProduct.isPending
    ? updateProduct.variables.id
    : null;

  async function confirmDelete() {
    if (!pendingDelete) {
      return;
    }

    const deleted = await deleteProduct
      .mutateAsync(pendingDelete.id)
      .then(() => true)
      .catch(() => false);

    if (deleted) {
      setPendingDelete(null);
    }
  }

  return (
    <section className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-4 py-8">
      <PageHeader
        title="My products"
        action={
          <Link href="/sell" className={buttonVariants()}>
            <Plus aria-hidden="true" />
            Sell
          </Link>
        }
      />
      <div
        role="group"
        aria-label="Filter by status"
        className="-mx-4 flex [scrollbar-width:none] gap-2 overflow-x-auto px-4"
      >
        {tabs.map((tab) => (
          <Button
            key={tab.label}
            variant={tab.status === status ? "default" : "glass"}
            aria-pressed={tab.status === status}
            onClick={() => setStatus(tab.status)}
          >
            {tab.label}
          </Button>
        ))}
      </div>
      {isError && !products && (
        <div className="flex flex-col items-start gap-3">
          <FormAlert message="Your products didn't load." />
          <Button variant="glass" onClick={() => void refetch()}>
            Try again
          </Button>
        </div>
      )}
      {!products && !isError && (
        <div className="flex flex-col gap-3">
          <Skeleton className="h-28 rounded-card" />
          <Skeleton className="h-28 rounded-card" />
        </div>
      )}
      {products?.length === 0 && (
        <div className="flex flex-col items-start gap-3 rounded-card bg-card p-6">
          <Store className="size-8 text-sprout" aria-hidden="true" />
          <p className="text-muted-foreground">
            {status
              ? "No products with this status."
              : "You haven't listed anything yet."}
          </p>
        </div>
      )}
      {products && products.length > 0 && (
        <ul className="flex flex-col gap-3">
          {products.map((product) => (
            <li key={product.id}>
              <MyProductRow
                product={product}
                isUpdating={updatingId === product.id}
                onToggleHidden={() =>
                  updateProduct.mutate({
                    id: product.id,
                    changes: {
                      status: product.status === "hidden" ? "active" : "hidden",
                    },
                  })
                }
                onDelete={() => setPendingDelete(product)}
              />
            </li>
          ))}
        </ul>
      )}
      {updateProduct.isError && <FormAlert message={genericErrorMessage} />}
      {isFetchNextPageError && (
        <FormAlert message="More products didn't load." />
      )}
      {hasNextPage && (
        <Button
          variant="glass"
          className="self-center"
          disabled={isFetchingNextPage}
          onClick={() => void fetchNextPage()}
        >
          {isFetchingNextPage ? "Loading more…" : "Show more"}
        </Button>
      )}
      <ConfirmDialog
        open={pendingDelete !== null}
        onOpenChange={(isOpen) => {
          if (!isOpen) {
            setPendingDelete(null);
          }
        }}
        title="Delete this product?"
        description="It disappears from search, buyers' carts and your list. Past orders keep their record of it."
        confirmLabel="Delete product"
        pendingLabel="Deleting…"
        isPending={deleteProduct.isPending}
        errorMessage={deleteProduct.isError ? genericErrorMessage : undefined}
        onConfirm={() => void confirmDelete()}
      />
    </section>
  );
}
