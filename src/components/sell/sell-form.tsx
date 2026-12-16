"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import type { PickedPhoto } from "@/components/sell/photo-picker";
import { PhotoPicker } from "@/components/sell/photo-picker";
import { ProductDetailsFields } from "@/components/sell/product-details-fields";
import type {
  ProductFormInput,
  ProductFormOutput,
} from "@/components/sell/product-form-schema";
import {
  emptyProductForm,
  productFields,
  productFormSchema,
} from "@/components/sell/product-form-schema";
import { Button } from "@/components/ui/button";
import { FormAlert } from "@/components/ui/form-alert";
import { applyMutationError } from "@/lib/forms/apply-api-errors";
import {
  uploadProductImage,
  useCreateProduct,
  useRefreshProducts,
} from "@/lib/queries/my-products";

const missingPhotoMessage = "Add at least one photo.";

export function SellForm() {
  const router = useRouter();
  const createProduct = useCreateProduct();
  const refreshProducts = useRefreshProducts();
  const [photos, setPhotos] = useState<PickedPhoto[]>([]);
  const [photoError, setPhotoError] = useState<string>();
  const [incompleteProductId, setIncompleteProductId] = useState<number>();
  const photosRef = useRef(photos);
  const form = useForm<ProductFormInput, unknown, ProductFormOutput>({
    resolver: zodResolver(productFormSchema("create")),
    defaultValues: emptyProductForm,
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

  async function publish(values: ProductFormOutput) {
    if (!requirePhotos()) {
      return;
    }

    try {
      const product = await createProduct.mutateAsync(values);
      const uploads = await Promise.allSettled(
        photos.map((photo, position) =>
          uploadProductImage({
            productId: product.id,
            file: photo.file,
            position,
          }),
        ),
      );
      await refreshProducts();

      if (uploads.some(({ status }) => status === "rejected")) {
        setIncompleteProductId(product.id);
        return;
      }

      router.push(`/products/${product.id}`);
    } catch (error) {
      applyMutationError(setError, error, productFields);
    }
  }

  if (incompleteProductId) {
    return (
      <div className="flex flex-col items-start gap-4 rounded-card bg-card p-6">
        <FormAlert message="Your product is live, but some photos didn't upload." />
        <Link
          href={`/my-products/${incompleteProductId}/edit`}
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
      <ProductDetailsFields form={form} />
      <FormAlert message={errors.root?.serverError?.message} />
      <Button type="submit" size="lg" disabled={isSubmitting}>
        {isSubmitting ? "Publishing…" : "Publish product"}
      </Button>
    </form>
  );
}
