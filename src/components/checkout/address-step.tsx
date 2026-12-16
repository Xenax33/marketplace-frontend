"use client";

import { useState } from "react";

import { MapPin, Pencil, Plus } from "lucide-react";

import { AddressForm } from "@/components/addresses/address-form";
import { Button } from "@/components/ui/button";
import { FormAlert } from "@/components/ui/form-alert";
import { Sheet } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { useResetOnHide } from "@/hooks/use-reset-on-hide";
import { countryName } from "@/lib/countries";
import { useMyAddress } from "@/lib/queries/address";

type AddressStepProps = {
  onContinue: () => void;
  error?: string;
};

export function AddressStep({ onContinue, error }: AddressStepProps) {
  const { data: address, isError, refetch } = useMyAddress();
  const [isEditing, setIsEditing] = useState(false);

  useResetOnHide(() => setIsEditing(false));

  return (
    <div className="flex flex-col gap-4">
      {address === undefined && isError && (
        <div className="flex flex-col items-start gap-3">
          <FormAlert message="Your address didn't load." />
          <Button variant="glass" onClick={() => void refetch()}>
            Try again
          </Button>
        </div>
      )}
      {address === undefined && !isError && (
        <Skeleton className="h-24 rounded-card" />
      )}
      {address === null && (
        <div className="flex flex-col items-start gap-3 rounded-card bg-card p-5">
          <MapPin className="size-7 text-sprout" aria-hidden="true" />
          <p className="text-muted-foreground">
            Add the address your order should go to.
          </p>
          <Button variant="glass" onClick={() => setIsEditing(true)}>
            <Plus aria-hidden="true" />
            Add address
          </Button>
        </div>
      )}
      {address && (
        <section
          aria-label="Delivery address"
          className="flex items-start justify-between gap-3 rounded-card bg-card p-4"
        >
          <span className="flex flex-col text-sm">
            <span className="text-base font-medium">{address.full_name}</span>
            <span className="text-muted-foreground">
              {[address.line1, address.line2, address.city]
                .filter(Boolean)
                .join(", ")}
            </span>
            <span className="text-muted-foreground">
              {countryName(address.country)}
            </span>
          </span>
          <Button variant="ghost" onClick={() => setIsEditing(true)}>
            <Pencil aria-hidden="true" />
            Edit
          </Button>
        </section>
      )}
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <Button size="lg" disabled={!address} onClick={onContinue}>
        Continue to payment
      </Button>
      <Sheet
        open={isEditing}
        onOpenChange={setIsEditing}
        title={address ? "Edit address" : "Add address"}
      >
        {isEditing && (
          <AddressForm
            address={address ?? undefined}
            onSaved={() => setIsEditing(false)}
          />
        )}
      </Sheet>
    </div>
  );
}
