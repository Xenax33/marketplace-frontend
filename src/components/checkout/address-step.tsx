"use client";

import { useState } from "react";

import { MapPin, Plus } from "lucide-react";

import { AddressForm } from "@/components/addresses/address-form";
import { Button } from "@/components/ui/button";
import { FormAlert } from "@/components/ui/form-alert";
import { Sheet } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { useResetOnHide } from "@/hooks/use-reset-on-hide";
import { countryName } from "@/lib/countries";
import type { Address } from "@/lib/queries/addresses";
import { useMyAddresses } from "@/lib/queries/addresses";

type AddressStepProps = {
  selectedId: number | null;
  onSelect: (address: Address) => void;
  onContinue: () => void;
  error?: string;
};

export function AddressStep({
  selectedId,
  onSelect,
  onContinue,
  error,
}: AddressStepProps) {
  const { data, isError, refetch } = useMyAddresses();
  const [isAdding, setIsAdding] = useState(false);
  const addresses = data?.results;

  useResetOnHide(() => setIsAdding(false));

  return (
    <div className="flex flex-col gap-4">
      {!addresses && isError && (
        <div className="flex flex-col items-start gap-3">
          <FormAlert message="Your addresses didn't load." />
          <Button variant="glass" onClick={() => void refetch()}>
            Try again
          </Button>
        </div>
      )}
      {!addresses && !isError && (
        <div className="flex flex-col gap-3">
          <Skeleton className="h-24 rounded-card" />
          <Skeleton className="h-24 rounded-card" />
        </div>
      )}
      {addresses?.length === 0 && (
        <div className="flex flex-col items-start gap-3 rounded-card bg-card p-5">
          <MapPin className="size-7 text-sprout" aria-hidden="true" />
          <p className="text-muted-foreground">
            Add the address your order should go to.
          </p>
        </div>
      )}
      {addresses && addresses.length > 0 && (
        <fieldset className="flex flex-col gap-3">
          <legend className="sr-only">Delivery address</legend>
          {addresses.map((address) => (
            <label
              key={address.id}
              className="flex cursor-pointer gap-3 rounded-card border border-transparent bg-card p-4 transition-colors has-checked:border-sprout has-focus-visible:ring-3 has-focus-visible:ring-ring/50"
            >
              <input
                type="radio"
                name="address"
                className="mt-1 size-5 accent-forest"
                checked={selectedId === address.id}
                onChange={() => onSelect(address)}
              />
              <span className="flex flex-col text-sm">
                <span className="text-base font-medium">
                  {address.full_name}
                </span>
                <span className="text-muted-foreground">
                  {[address.line1, address.line2, address.city]
                    .filter(Boolean)
                    .join(", ")}
                </span>
                <span className="text-muted-foreground">
                  {countryName(address.country)}
                </span>
              </span>
            </label>
          ))}
        </fieldset>
      )}
      <Button
        variant="glass"
        className="self-start"
        onClick={() => setIsAdding(true)}
      >
        <Plus aria-hidden="true" />
        Add a new address
      </Button>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <Button size="lg" disabled={selectedId === null} onClick={onContinue}>
        Continue to payment
      </Button>
      <Sheet open={isAdding} onOpenChange={setIsAdding} title="Add address">
        {isAdding && (
          <AddressForm
            onSaved={(address) => {
              onSelect(address);
              setIsAdding(false);
            }}
          />
        )}
      </Sheet>
    </div>
  );
}
