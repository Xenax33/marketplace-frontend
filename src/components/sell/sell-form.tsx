"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { ListingDetailsFields } from "@/components/sell/listing-details-fields";
import type {
  ListingFormInput,
  ListingFormOutput,
} from "@/components/sell/listing-form-schema";
import {
  emptyListingForm,
  listingFields,
  listingFormSchema,
} from "@/components/sell/listing-form-schema";
import type { PickedPhoto } from "@/components/sell/photo-picker";
import { PhotoPicker } from "@/components/sell/photo-picker";
import { Button } from "@/components/ui/button";
import { FormAlert } from "@/components/ui/form-alert";
import { applyMutationError } from "@/lib/forms/apply-api-errors";
import {
  uploadListingImage,
  useCreateListing,
  useRefreshListings,
} from "@/lib/queries/my-listings";

const missingPhotoMessage = "Add at least one photo.";

export function SellForm() {
  const router = useRouter();
  const createListing = useCreateListing();
  const refreshListings = useRefreshListings();
  const [photos, setPhotos] = useState<PickedPhoto[]>([]);
  const [photoError, setPhotoError] = useState<string>();
  const [incompleteListingId, setIncompleteListingId] = useState<number>();
  const photosRef = useRef(photos);
  const form = useForm<ListingFormInput, unknown, ListingFormOutput>({
    resolver: zodResolver(listingFormSchema("create")),
    defaultValues: emptyListingForm,
  });
  const {
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = form;

  useEffect(() => {
    photosRef.current = photos;
  }, [photos]);

  useEffect(
    () => () => {
      for (const photo of photosRef.current) {
        URL.revokeObjectURL(photo.previewUrl);
      }
    },
    [],
  );

  function requirePhotos() {
    if (photos.length === 0) {
      setPhotoError(missingPhotoMessage);
      return false;
    }

    return true;
  }

  async function publish(values: ListingFormOutput) {
    if (!requirePhotos()) {
      return;
    }

    try {
      const listing = await createListing.mutateAsync(values);
      const uploads = await Promise.allSettled(
        photos.map((photo, position) =>
          uploadListingImage({
            listingId: listing.id,
            file: photo.file,
            position,
          }),
        ),
      );
      await refreshListings();

      if (uploads.some(({ status }) => status === "rejected")) {
        setIncompleteListingId(listing.id);
        return;
      }

      router.push(`/listings/${listing.id}`);
    } catch (error) {
      applyMutationError(setError, error, listingFields);
    }
  }

  if (incompleteListingId) {
    return (
      <div className="flex flex-col items-start gap-4 rounded-card bg-card p-6">
        <FormAlert message="Your listing is live, but some photos didn't upload." />
        <Link
          href={`/my-listings/${incompleteListingId}/edit`}
          className="font-medium text-sprout underline-offset-4 hover:underline"
        >
          Add the missing photos
        </Link>
      </div>
    );
  }

  return (
    <form
      noValidate
      onSubmit={(event) => void handleSubmit(publish, requirePhotos)(event)}
      className="flex flex-col gap-6"
    >
      <PhotoPicker
        photos={photos}
        onChange={(nextPhotos) => {
          setPhotos(nextPhotos);
          if (nextPhotos.length > 0 && photoError === missingPhotoMessage) {
            setPhotoError(undefined);
          }
        }}
        error={photoError}
        onError={setPhotoError}
      />
      <ListingDetailsFields form={form} />
      <FormAlert message={errors.root?.serverError?.message} />
      <Button type="submit" size="lg" disabled={isSubmitting}>
        {isSubmitting ? "Publishing…" : "Publish listing"}
      </Button>
    </form>
  );
}
