"use client";

import Image from "next/image";
import type { ChangeEvent } from "react";
import { useId } from "react";

import { ImagePlus, Star, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { acceptedImageTypes, validateImage } from "@/lib/images";

export const maxListingPhotos = 5;

export type PickedPhoto = { id: string; file: File; previewUrl: string };

type PhotoPickerProps = {
  photos: PickedPhoto[];
  onChange: (photos: PickedPhoto[]) => void;
  error?: string;
  onError: (message: string | undefined) => void;
};

export function PhotoPicker({
  photos,
  onChange,
  error,
  onError,
}: PhotoPickerProps) {
  const inputId = useId();
  const slotsLeft = maxListingPhotos - photos.length;

  function addPhotos(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";

    const invalidMessage = files.map(validateImage).find(Boolean);
    const accepted = files
      .filter((file) => !validateImage(file))
      .slice(0, slotsLeft);

    onError(
      invalidMessage ??
        (files.length > slotsLeft
          ? `A listing can have at most ${maxListingPhotos} photos.`
          : undefined),
    );
    onChange([
      ...photos,
      ...accepted.map((file) => ({
        id: crypto.randomUUID(),
        file,
        previewUrl: URL.createObjectURL(file),
      })),
    ]);
  }

  function removePhoto(photo: PickedPhoto) {
    URL.revokeObjectURL(photo.previewUrl);
    onChange(photos.filter(({ id }) => id !== photo.id));
  }

  function makeCover(photo: PickedPhoto) {
    onChange([photo, ...photos.filter(({ id }) => id !== photo.id)]);
  }

  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-1 text-sm font-medium">
        Photos ({photos.length} of {maxListingPhotos})
      </legend>
      <p className="text-sm text-muted-foreground">
        The first photo is the cover buyers see in search.
      </p>
      <ul className="grid grid-cols-3 gap-2 sm:grid-cols-5">
        {photos.map((photo, index) => (
          <li key={photo.id} className="flex flex-col gap-1">
            <div className="relative aspect-square overflow-hidden rounded-field bg-card">
              <Image
                src={photo.previewUrl}
                alt={`Photo ${index + 1}`}
                fill
                unoptimized
                className="object-cover"
              />
              <Button
                type="button"
                variant="glass"
                size="icon"
                aria-label={`Remove photo ${index + 1}`}
                className="absolute top-1 right-1"
                onClick={() => removePhoto(photo)}
              >
                <X aria-hidden="true" />
              </Button>
            </div>
            {index === 0 ? (
              <p className="inline-flex min-h-11 items-center justify-center gap-1 text-xs font-medium text-sprout">
                <Star className="size-3.5" aria-hidden="true" />
                Cover
              </p>
            ) : (
              <Button
                type="button"
                variant="ghost"
                className="h-11 px-2 text-xs"
                onClick={() => makeCover(photo)}
              >
                Make cover
              </Button>
            )}
          </li>
        ))}
        {slotsLeft > 0 && (
          <li>
            <input
              id={inputId}
              type="file"
              multiple
              accept={acceptedImageTypes.join(",")}
              className="peer sr-only"
              onChange={addPhotos}
            />
            <label
              htmlFor={inputId}
              className="flex aspect-square cursor-pointer flex-col items-center justify-center gap-1 rounded-field border border-dashed border-input text-sm text-muted-foreground transition-colors peer-focus-visible:ring-3 peer-focus-visible:ring-ring/50 hover:border-sprout hover:text-sprout"
            >
              <ImagePlus className="size-6" aria-hidden="true" />
              Add photos
            </label>
          </li>
        )}
      </ul>
      {error && <p className="text-sm text-destructive">{error}</p>}
    </fieldset>
  );
}
