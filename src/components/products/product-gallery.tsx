"use client";

import Image from "next/image";
import { useState } from "react";

import { ImageOff } from "lucide-react";

import { productCoverAttribute } from "@/lib/fly-to-cart-markers";
import type { ProductDetail } from "@/lib/queries/products";

type ProductGalleryProps = {
  images: ProductDetail["images"];
  title: string;
};

export function ProductGallery({ images, title }: ProductGalleryProps) {
  const [currentIndex, setCurrentIndex] = useState(0);

  if (images.length === 0) {
    return (
      <div className="flex aspect-square items-center justify-center rounded-card bg-card text-lichen">
        <ImageOff className="size-10" aria-hidden="true" />
      </div>
    );
  }

  return (
    <div className="relative">
      <div
        role="region"
        aria-label={`Photos of ${title}`}
        tabIndex={0}
        className="flex snap-x snap-mandatory [scrollbar-width:none] overflow-x-auto rounded-card outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        onScroll={(event) => {
          const { scrollLeft, clientWidth } = event.currentTarget;
          setCurrentIndex(Math.round(scrollLeft / clientWidth));
        }}
      >
        {images.map((image, index) => (
          <div
            key={image.id}
            className="relative aspect-square w-full shrink-0 snap-center bg-card"
            {...(index === 0 ? { [productCoverAttribute]: "" } : {})}
          >
            <Image
              src={image.image}
              alt={`${title}, photo ${index + 1} of ${images.length}`}
              fill
              sizes="(min-width: 768px) 50vw, 100vw"
              priority={index === 0}
              className="object-cover"
            />
          </div>
        ))}
      </div>
      {images.length > 1 && (
        <p
          aria-hidden="true"
          className="absolute right-3 bottom-3 rounded-full glass px-3 py-1 text-sm tabular-nums"
        >
          {currentIndex + 1} / {images.length}
        </p>
      )}
    </div>
  );
}
