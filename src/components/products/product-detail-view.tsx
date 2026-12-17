"use client";

import Link from "next/link";
import { notFound } from "next/navigation";

import type { LucideIcon } from "lucide-react";
import {
  ChevronRight,
  Clock,
  Layers,
  MapPin,
  PackageX,
  Sparkles,
  Tag,
} from "lucide-react";

import { AddToCartBar } from "@/components/cart/add-to-cart-bar";
import { ProductGallery } from "@/components/products/product-gallery";
import { UserAvatar } from "@/components/profile/user-avatar";
import { Button } from "@/components/ui/button";
import { FormAlert } from "@/components/ui/form-alert";
import { Skeleton } from "@/components/ui/skeleton";
import { WishlistButton } from "@/components/wishlist/wishlist-button";
import { ApiError } from "@/lib/api/api-error";
import { displayName } from "@/lib/display-name";
import { conditionLabels, formatPrice, formatRelativeTime } from "@/lib/format";
import { useCategoryName } from "@/lib/queries/products";
import { useProduct } from "@/lib/queries/use-products";

const memberSinceFormat = new Intl.DateTimeFormat("en", {
  month: "long",
  year: "numeric",
});

function DetailFact({
  icon: Icon,
  children,
}: {
  icon: LucideIcon;
  children: string;
}) {
  return (
    <li className="flex items-center gap-2 text-sm">
      <Icon className="size-4 shrink-0 text-sprout" aria-hidden="true" />
      {children}
    </li>
  );
}

export function ProductDetailSkeleton() {
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <Skeleton className="aspect-square rounded-card" />
      <div className="flex flex-col gap-3">
        <Skeleton className="h-9 w-3/4" />
        <Skeleton className="h-8 w-1/3" />
        <Skeleton className="h-24" />
      </div>
    </div>
  );
}

export function ProductDetailView({ productId }: { productId: number }) {
  const {
    data: product,
    error,
    refetch,
    showsWishlistState,
  } = useProduct(productId);
  const categoryName = useCategoryName(product?.category ?? "");

  if (!product && error instanceof ApiError && error.status === 404) {
    notFound();
  }

  if (!product && error) {
    return (
      <div className="flex flex-col items-start gap-3">
        <FormAlert message="This product didn't load." />
        <Button variant="glass" onClick={() => void refetch()}>
          Try again
        </Button>
      </div>
    );
  }

  if (!product) {
    return <ProductDetailSkeleton />;
  }

  const isSoldOut = product.status === "sold_out";
  const seller = product.seller;

  return (
    <div className="grid gap-6 md:grid-cols-2 md:gap-10">
      <ProductGallery images={product.images} title={product.title} />
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <div className="flex items-start justify-between gap-3">
            <h1 className="text-3xl font-bold tracking-tight text-balance">
              {product.title}
            </h1>
            <WishlistButton
              product={product}
              isWishlisted={product.is_wishlisted}
              showsWishlistState={showsWishlistState}
              className="shrink-0"
            />
          </div>
          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <p className="font-heading text-3xl font-extrabold tabular-nums">
              {formatPrice(product.price)}
            </p>
            {isSoldOut && (
              <p className="inline-flex items-center gap-1.5 font-medium text-ember">
                <PackageX className="size-5" aria-hidden="true" />
                Sold out
              </p>
            )}
          </div>
        </div>
        <AddToCartBar product={product} />
        <ul className="grid grid-cols-2 gap-3">
          <DetailFact icon={Sparkles}>
            {conditionLabels[product.condition]}
          </DetailFact>
          <DetailFact icon={MapPin}>{product.city}</DetailFact>
          <DetailFact icon={Tag}>{categoryName ?? product.category}</DetailFact>
          {!isSoldOut && product.quantity !== undefined && (
            <DetailFact
              icon={Layers}
            >{`${product.quantity} available`}</DetailFact>
          )}
          <li className="flex items-center gap-2 text-sm">
            <Clock className="size-4 shrink-0 text-sprout" aria-hidden="true" />
            <time dateTime={product.created_at} suppressHydrationWarning>
              Listed {formatRelativeTime(product.created_at)}
            </time>
          </li>
        </ul>
        <div className="flex flex-col gap-2">
          <h2 className="text-xl font-bold">Description</h2>
          <p className="max-w-prose whitespace-pre-line text-muted-foreground">
            {product.description}
          </p>
        </div>
        <Link
          href={`/users/${seller.username}`}
          className="flex items-center gap-3 rounded-card bg-card p-4 transition-colors hover:bg-white/5"
        >
          <UserAvatar src={seller.avatar} name={displayName(seller)} />
          <div className="flex min-w-0 flex-1 flex-col">
            <p className="truncate font-medium">{displayName(seller)}</p>
            <p className="text-sm text-muted-foreground">
              Member since{" "}
              {memberSinceFormat.format(new Date(seller.date_joined))}
            </p>
          </div>
          <ChevronRight
            className="size-5 text-muted-foreground"
            aria-hidden="true"
          />
        </Link>
      </div>
    </div>
  );
}
