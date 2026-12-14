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
import type { Address } from "@/lib/queries/addresses";
import {
  useDeleteAddress,
  useMyAddresses,
  useUpdateAddress,
} from "@/lib/queries/addresses";

type SheetState = { mode: "create" } | { mode: "edit"; address: Address };

function EmptyAddressBook({ onAdd }: { onAdd: () => void }) {
  return (
    <div className="flex flex-col items-start gap-3 rounded-card bg-card p-6">
      <MapPin className="size-8 text-sprout" aria-hidden="true" />
      <h2 className="text-xl font-bold">No addresses yet</h2>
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

export function AddressBook() {
  const { data, isError, refetch } = useMyAddresses();
  const updateAddress = useUpdateAddress();
  const deleteAddress = useDeleteAddress();
  const [sheet, setSheet] = useState<SheetState | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Address | null>(null);

  useResetOnHide(() => {
    setSheet(null);
    setPendingDelete(null);
  });

  const addresses = data?.results;
  const settingDefaultId = updateAddress.isPending
    ? updateAddress.variables.id
    : null;

  async function confirmDelete() {
    if (!pendingDelete) {
      return;
    }

    await deleteAddress.mutateAsync(pendingDelete.id).catch(() => null);
    setPendingDelete(null);
  }

  return (
    <section className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-4 py-8">
      <PageHeader
        title="Addresses"
        backHref="/account"
        backLabel="Back to account"
        action={
          addresses &&
          addresses.length > 0 && (
            <Button
              size="icon"
              aria-label="Add address"
              onClick={() => setSheet({ mode: "create" })}
            >
              <Plus aria-hidden="true" />
            </Button>
          )
        }
      />
      {isError && (
        <div className="flex flex-col items-start gap-3">
          <FormAlert message="Your addresses didn't load." />
          <Button variant="glass" onClick={() => void refetch()}>
            Try again
          </Button>
        </div>
      )}
      {!addresses && !isError && (
        <div className="flex flex-col gap-4">
          <Skeleton className="h-44 rounded-card" />
          <Skeleton className="h-44 rounded-card" />
        </div>
      )}
      {addresses?.length === 0 && (
        <EmptyAddressBook onAdd={() => setSheet({ mode: "create" })} />
      )}
      {addresses && addresses.length > 0 && (
        <ul className="flex flex-col gap-4">
          {addresses.map((address) => (
            <li key={address.id}>
              <AddressCard
                address={address}
                isSettingDefault={settingDefaultId === address.id}
                onEdit={() => setSheet({ mode: "edit", address })}
                onSetDefault={() =>
                  updateAddress.mutate({
                    id: address.id,
                    changes: { is_default: true },
                  })
                }
                onDelete={() => setPendingDelete(address)}
              />
            </li>
          ))}
        </ul>
      )}
      {(updateAddress.isError || deleteAddress.isError) && (
        <FormAlert message={genericErrorMessage} />
      )}
      <Sheet
        open={sheet !== null}
        onOpenChange={(isOpen) => {
          if (!isOpen) {
            setSheet(null);
          }
        }}
        title={sheet?.mode === "edit" ? "Edit address" : "Add address"}
      >
        {sheet && (
          <AddressForm
            key={sheet.mode === "edit" ? sheet.address.id : "new"}
            address={sheet.mode === "edit" ? sheet.address : undefined}
            onSaved={() => setSheet(null)}
          />
        )}
      </Sheet>
      <ConfirmDialog
        open={pendingDelete !== null}
        onOpenChange={(isOpen) => {
          if (!isOpen) {
            setPendingDelete(null);
          }
        }}
        title="Delete this address?"
        description={
          pendingDelete?.is_default
            ? "This is your default address. Pick a new default after deleting it."
            : "It will no longer appear in your address book or at checkout."
        }
        confirmLabel="Delete address"
        pendingLabel="Deleting…"
        isPending={deleteAddress.isPending}
        onConfirm={() => void confirmDelete()}
      />
    </section>
  );
}
