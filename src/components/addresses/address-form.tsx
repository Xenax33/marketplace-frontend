"use client";

import { useId } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { FormAlert } from "@/components/ui/form-alert";
import { TextField } from "@/components/ui/text-field";
import { countryOptions, countrySchema } from "@/lib/countries";
import { applyMutationError } from "@/lib/forms/apply-api-errors";
import { dirtyValues } from "@/lib/forms/dirty-values";
import { phoneNumberSchema } from "@/lib/phone";
import type { Address } from "@/lib/queries/addresses";
import { useCreateAddress, useUpdateAddress } from "@/lib/queries/addresses";

const addressFormSchema = z.object({
  full_name: z.string().trim().min(1, "Enter the recipient's full name."),
  phone_number: phoneNumberSchema,
  line1: z.string().trim().min(1, "Enter the street address."),
  line2: z.string().trim(),
  city: z.string().trim().min(1, "Enter the city."),
  state: z.string().trim(),
  postal_code: z.string().trim(),
  country: countrySchema,
  is_default: z.boolean(),
});

type AddressFormInput = z.input<typeof addressFormSchema>;
type AddressFormOutput = z.output<typeof addressFormSchema>;

const addressFields = Object.keys(
  addressFormSchema.shape,
) as (keyof AddressFormInput)[];

const emptyAddress: AddressFormInput = {
  full_name: "",
  phone_number: "",
  line1: "",
  line2: "",
  city: "",
  state: "",
  postal_code: "",
  country: "PK",
  is_default: false,
};

function toFormValues(address: Address): AddressFormInput {
  return {
    full_name: address.full_name,
    phone_number: address.phone_number,
    line1: address.line1,
    line2: address.line2 ?? "",
    city: address.city,
    state: address.state ?? "",
    postal_code: address.postal_code ?? "",
    country: address.country,
    is_default: address.is_default ?? false,
  };
}

type AddressFormProps = {
  address?: Address;
  onSaved: (address: Address) => void;
};

export function AddressForm({ address, onSaved }: AddressFormProps) {
  const countryFieldId = useId();
  const createAddress = useCreateAddress();
  const updateAddress = useUpdateAddress();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isDirty, isSubmitting, dirtyFields },
  } = useForm<AddressFormInput, unknown, AddressFormOutput>({
    resolver: zodResolver(addressFormSchema),
    defaultValues: address ? toFormValues(address) : emptyAddress,
  });

  async function saveAddress(values: AddressFormOutput) {
    try {
      const saved = address
        ? await updateAddress.mutateAsync({
            id: address.id,
            changes: dirtyValues(values, dirtyFields),
          })
        : await createAddress.mutateAsync(values);
      onSaved(saved);
    } catch (error) {
      applyMutationError(setError, error, addressFields);
    }
  }

  return (
    <form
      noValidate
      onSubmit={(event) => void handleSubmit(saveAddress)(event)}
      className="flex flex-col gap-4"
    >
      <TextField
        label="Full name"
        autoComplete="name"
        error={errors.full_name?.message}
        {...register("full_name")}
      />
      <TextField
        label="Phone number"
        type="tel"
        autoComplete="tel"
        placeholder="0300 1234567"
        error={errors.phone_number?.message}
        {...register("phone_number")}
      />
      <TextField
        label="Street address"
        autoComplete="address-line1"
        error={errors.line1?.message}
        {...register("line1")}
      />
      <TextField
        label="Apartment, suite, etc. (optional)"
        autoComplete="address-line2"
        error={errors.line2?.message}
        {...register("line2")}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          label="City"
          autoComplete="address-level2"
          error={errors.city?.message}
          {...register("city")}
        />
        <TextField
          label="State or province (optional)"
          autoComplete="address-level1"
          error={errors.state?.message}
          {...register("state")}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          label="Postal code (optional)"
          autoComplete="postal-code"
          error={errors.postal_code?.message}
          {...register("postal_code")}
        />
        <div className="flex flex-col gap-1.5">
          <label htmlFor={countryFieldId} className="text-sm font-medium">
            Country
          </label>
          <select
            id={countryFieldId}
            autoComplete="country"
            aria-invalid={errors.country ? true : undefined}
            className="h-12 rounded-field border border-input bg-pine-surface/70 px-4 text-base text-foreground outline-none focus-visible:border-sprout focus-visible:ring-3 focus-visible:ring-ring/30 aria-invalid:border-destructive"
            {...register("country")}
          >
            {countryOptions.map(({ code, name }) => (
              <option key={code} value={code}>
                {name}
              </option>
            ))}
          </select>
          {errors.country && (
            <p className="text-sm text-destructive">{errors.country.message}</p>
          )}
        </div>
      </div>
      {!address && (
        <label className="flex min-h-11 items-center gap-3">
          <input
            type="checkbox"
            className="size-5 accent-forest"
            {...register("is_default")}
          />
          <span>Use as my default address</span>
        </label>
      )}
      <FormAlert message={errors.root?.serverError?.message} />
      <Button
        type="submit"
        size="lg"
        disabled={isSubmitting || (Boolean(address) && !isDirty)}
      >
        {isSubmitting ? "Saving…" : address ? "Save changes" : "Add address"}
      </Button>
    </form>
  );
}
