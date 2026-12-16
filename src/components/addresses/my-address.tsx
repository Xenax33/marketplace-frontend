"use client";

import { useState } from "react";

import { MapPin, Plus } from "lucide-react";

import { AddressCard } from "@/components/addresses/address-card";
import { AddressForm } from "@/components/addresses/address-form";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { FormAlert } from "@/components/ui/form-alert";
import { Sheet } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { useResetOnHide } from "@/hooks/use-reset-on-hide";
import { genericErrorMessage } from "@/lib/forms/apply-api-errors";
import { useDeleteAddress, useMyAddress } from "@/lib/queries/address";

function NoAddress({ onAdd }: { onAdd: () => void }) {
  return (
    <div className="flex flex-col items-start gap-3 rounded-card bg-card p-6">
      <MapPin className="size-8 text-sprout" aria-hidden="true" />
      <h2 className="text-xl font-bold">No address yet</h2>
      <p className="text-muted-foreground">
        Add one now so checkout takes a single tap.
      </p>
      <Button onClick={onAdd}>
        <Plus aria-hidden="true" />
        Add address
      </Button>
    </div>
  );
}

export function MyAddress() {
  const { data: address, isError, refetch } = useMyAddress();
  const deleteAddress = useDeleteAddress();
  const [isEditing, setIsEditing] = useState(false);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);

  useResetOnHide(() => {
    setIsEditing(false);
    setIsConfirmingDelete(false);
  });

  async function confirmDelete() {
    await deleteAddress.mutateAsync().catch(() => null);
    setIsConfirmingDelete(false);
  }

  return (
    <section className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-4 py-8">
      <PageHeader
        title="Address"
        backHref="/account"
        backLabel="Back to account"
      />
      {address === undefined && isError && (
        <div className="flex flex-col items-start gap-3">
          <FormAlert message="Your address didn't load." />
          <Button variant="glass" onClick={() => void refetch()}>
            Try again
          </Button>
        </div>
      )}
      {address === undefined && !isError && (
        <Skeleton className="h-44 rounded-card" />
      )}
      {address === null && <NoAddress onAdd={() => setIsEditing(true)} />}
      {address && (
        <AddressCard
          address={address}
          onEdit={() => setIsEditing(true)}
          onDelete={() => setIsConfirmingDelete(true)}
        />
      )}
      {deleteAddress.isError && <FormAlert message={genericErrorMessage} />}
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
      <ConfirmDialog
        open={isConfirmingDelete}
        onOpenChange={setIsConfirmingDelete}
        title="Delete your address?"
        description="You'll need to add an address again before you can check out."
        confirmLabel="Delete address"
        pendingLabel="Deleting…"
        isPending={deleteAddress.isPending}
        onConfirm={() => void confirmDelete()}
      />
    </section>
  );
}
