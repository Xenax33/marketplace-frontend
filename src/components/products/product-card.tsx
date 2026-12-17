import Image from "next/image";
import Link from "next/link";

import { ImageOff, MapPin } from "lucide-react";

import { WishlistButton } from "@/components/wishlist/wishlist-button";
import { conditionLabels, formatPrice, formatRelativeTime } from "@/lib/format";
import type { ProductSummary } from "@/lib/queries/products";

type ProductCardProps = {
  product: ProductSummary;
  showsWishlistState: boolean;
};

export function ProductCard({ product, showsWishlistState }: ProductCardProps) {
  return (
    <div className="relative h-full">
      <Link
        href={`/products/${product.id}`}
        className="group flex h-full flex-col gap-2 rounded-card bg-card p-2 shadow-[0_8px_24px_-16px_rgb(0_0_0/0.8)] transition-transform duration-200 ease-spring outline-none focus-visible:ring-3 focus-visible:ring-ring/50 motion-safe:active:[transform:perspective(600px)_rotateX(3deg)_scale(0.97)]"
      >
        <div className="relative aspect-square overflow-hidden rounded-[12px] bg-pine">
          {product.cover_image ? (
            <Image
              src={product.cover_image}
              alt=""
              fill
              sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
              className="object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-lichen">
              <ImageOff className="size-8" aria-hidden="true" />
            </div>
          )}
        </div>
        <div className="flex flex-1 flex-col gap-1 px-1 pb-1">
          <p className="font-heading text-lg leading-tight font-bold tabular-nums">
            {formatPrice(product.price)}
          </p>
          <h3 className="line-clamp-2 font-sans text-sm">{product.title}</h3>
          <p className="mt-auto flex items-center gap-1 pt-1 text-xs text-muted-foreground">
            <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">{product.city}</span>
            <span aria-hidden="true">,</span>
            <span className="shrink-0">
              {conditionLabels[product.condition]}
            </span>
          </p>
          <time
            dateTime={product.created_at}
            suppressHydrationWarning
            className="text-xs text-muted-foreground"
          >
            {formatRelativeTime(product.created_at)}
          </time>
        </div>
      </Link>
      <WishlistButton
        product={product}
        isWishlisted={product.is_wishlisted}
        showsWishlistState={showsWishlistState}
        className="absolute top-4 right-4"
      />
    </div>
  );
}
