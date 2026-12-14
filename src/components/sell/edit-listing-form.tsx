"use client";

import { useState } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import { Check } from "lucide-react";
import { useForm } from "react-hook-form";

import { ListingDetailsFields } from "@/components/sell/listing-details-fields";
import type {
  ListingFormInput,
  ListingFormOutput,
} from "@/components/sell/listing-form-schema";
import {
  listingFields,
  listingFormSchema,
  toListingFormValues,
} from "@/components/sell/listing-form-schema";
import { Button } from "@/components/ui/button";
import { FormAlert } from "@/components/ui/form-alert";
import { applyMutationError } from "@/lib/forms/apply-api-errors";
import { dirtyValues } from "@/lib/forms/dirty-values";
import type { MyListing } from "@/lib/queries/my-listings";
import { useUpdateListing } from "@/lib/queries/my-listings";

export function EditListingForm({ listing }: { listing: MyListing }) {
  const updateListing = useUpdateListing();
  const [savedMessage, setSavedMessage] = useState<string>();
  const form = useForm<ListingFormInput, unknown, ListingFormOutput>({
    resolver: zodResolver(listingFormSchema("edit")),
    defaultValues: toListingFormValues(listing),
  });
  const {
    handleSubmit,
    reset,
    setError,
    formState: { errors, isDirty, isSubmitting, dirtyFields },
  } = form;

  async function saveChanges(values: ListingFormOutput) {
    setSavedMessage(undefined);

    try {
      const saved = await updateListing.mutateAsync({
        id: listing.id,
        changes: dirtyValues(values, dirtyFields),
      });
      reset(toListingFormValues(saved));
      setSavedMessage("Changes saved.");
    } catch (error) {
      applyMutationError(setError, error, listingFields);
    }
  }

  return (
    <form
      noValidate
      onSubmit={(event) => void handleSubmit(saveChanges)(event)}
      className="flex flex-col gap-6"
    >
      <h2 className="text-xl font-bold">Details</h2>
      <ListingDetailsFields form={form} />
      <FormAlert message={errors.root?.serverError?.message} />
      <div className="flex items-center gap-3">
        <Button type="submit" size="lg" disabled={!isDirty || isSubmitting}>
          {isSubmitting ? "Saving…" : "Save changes"}
        </Button>
        {savedMessage && !isDirty && (
          <p
            role="status"
            className="inline-flex items-center gap-1.5 text-sm text-sprout"
          >
            <Check className="size-4" aria-hidden="true" />
            {savedMessage}
          </p>
        )}
      </div>
    </form>
  );
}
