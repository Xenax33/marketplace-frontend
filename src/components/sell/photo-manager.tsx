"use client";

import Image from "next/image";
import type { ChangeEvent } from "react";
import { useId, useState } from "react";

import { ArrowLeft, ArrowRight, ImagePlus, Star, Trash2 } from "lucide-react";
import { z } from "zod";

import { maxListingPhotos } from "@/components/sell/photo-picker";
import { Button } from "@/components/ui/button";
import { FormAlert } from "@/components/ui/form-alert";
import { ApiError } from "@/lib/api/api-error";
import { genericErrorMessage } from "@/lib/forms/apply-api-errors";
import { acceptedImageTypes, validateImage } from "@/lib/images";
import type { ListingImage, MyListing } from "@/lib/queries/my-listings";
import {
  useDeleteListingImage,
  useReorderListingImages,
  useUploadListingImage,
} from "@/lib/queries/my-listings";

const imageErrorSchema = z.object({ image: z.array(z.string()) });

function imageErrorMessage(error: unknown) {
  const parsed = imageErrorSchema.safeParse(
    error instanceof ApiError ? error.body : null,
  );

  return parsed.success ? parsed.data.image.join(" ") : genericErrorMessage;
}

function moved(images: ListingImage[], from: number, to: number) {
  const reordered = [...images];
  const [image] = reordered.splice(from, 1);

  if (image) {
    reordered.splice(to, 0, image);
  }

  return reordered;
}

export function PhotoManager({ listing }: { listing: MyListing }) {
  const inputId = useId();
  const uploadImage = useUploadListingImage();
  const deleteImage = useDeleteListingImage();
  const reorderImages = useReorderListingImages();
  const [errorMessage, setErrorMessage] = useState<string>();
  const images = listing.images.toSorted(
    (first, second) => (first.position ?? 0) - (second.position ?? 0),
  );
  const isBusy =
    uploadImage.isPending || deleteImage.isPending || reorderImages.isPending;

  async function run(action: () => Promise<unknown>) {
    setErrorMessage(undefined);

    try {
      await action();
    } catch (error) {
      setErrorMessage(imageErrorMessage(error));
    }
  }

  function addPhoto(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) {
      return;
    }

    const validationError = validateImage(file);

    if (validationError) {
      setErrorMessage(validationError);
      return;
    }

    void run(() => uploadImage.mutateAsync({ listingId: listing.id, file }));
  }

  function move(from: number, to: number) {
    void run(() =>
      reorderImages.mutateAsync({
        listingId: listing.id,
        orderedImages: moved(images, from, to),
      }),
    );
  }

  return (
    <section
      className="flex flex-col gap-2"
      aria-labelledby={`${inputId}-heading`}
    >
      <h2 id={`${inputId}-heading`} className="text-xl font-bold">
        Photos ({images.length} of {maxListingPhotos})
      </h2>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {images.map((image, index) => (
          <li key={image.id} className="flex flex-col gap-1">
            <div className="relative aspect-square overflow-hidden rounded-field bg-card">
              <Image
                src={image.image}
                alt={`Photo ${index + 1}`}
                fill
                sizes="(min-width: 640px) 33vw, 50vw"
                className="object-cover"
              />
            </div>
            {index === 0 && (
              <p className="inline-flex items-center gap-1 text-xs font-medium text-sprout">
                <Star className="size-3.5" aria-hidden="true" />
                Cover
              </p>
            )}
            <div className="flex justify-between">
              <Button
                variant="ghost"
                size="icon"
                aria-label={`Move photo ${index + 1} earlier`}
                disabled={isBusy || index === 0}
                onClick={() => move(index, index - 1)}
              >
                <ArrowLeft aria-hidden="true" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                aria-label={`Delete photo ${index + 1}`}
                className="text-destructive"
                disabled={isBusy || images.length === 1}
                onClick={() =>
                  void run(() =>
                    deleteImage.mutateAsync({
                      listingId: listing.id,
                      imageId: image.id,
                    }),
                  )
                }
              >
                <Trash2 aria-hidden="true" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                aria-label={`Move photo ${index + 1} later`}
                disabled={isBusy || index === images.length - 1}
                onClick={() => move(index, index + 1)}
              >
                <ArrowRight aria-hidden="true" />
              </Button>
            </div>
          </li>
        ))}
        {images.length < maxListingPhotos && (
          <li>
            <input
              id={inputId}
              type="file"
              accept={acceptedImageTypes.join(",")}
              className="peer sr-only"
              disabled={isBusy}
              onChange={addPhoto}
            />
            <label
              htmlFor={inputId}
              className="flex aspect-square cursor-pointer flex-col items-center justify-center gap-1 rounded-field border border-dashed border-input text-sm text-muted-foreground transition-colors peer-focus-visible:ring-3 peer-focus-visible:ring-ring/50 peer-disabled:pointer-events-none peer-disabled:opacity-50 hover:border-sprout hover:text-sprout"
            >
              <ImagePlus className="size-6" aria-hidden="true" />
              {uploadImage.isPending ? "Uploading…" : "Add photo"}
            </label>
          </li>
        )}
      </ul>
      {images.length === 1 && (
        <p className="text-sm text-muted-foreground">
          A listing needs at least one photo, so the last one can&apos;t be
          deleted.
        </p>
      )}
      <FormAlert message={errorMessage} />
    </section>
  );
}
