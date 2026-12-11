"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { useQueryClient } from "@tanstack/react-query";
import { Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useResetOnHide } from "@/hooks/use-reset-on-hide";
import { genericErrorMessage } from "@/lib/forms/apply-api-errors";
import { useDeleteAccount } from "@/lib/queries/profile";
import { logOut } from "@/lib/session/session-client";

export function DeleteAccountButton() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const deleteAccount = useDeleteAccount();
  const [isConfirming, setIsConfirming] = useState(false);

  useResetOnHide(() => setIsConfirming(false));

  async function confirmDelete() {
    const deleted = await deleteAccount
      .mutateAsync()
      .then(() => true)
      .catch(() => false);

    if (!deleted) {
      return;
    }

    await logOut();
    queryClient.clear();
    router.replace("/");
  }

  return (
    <>
      <Button variant="destructive" onClick={() => setIsConfirming(true)}>
        <Trash2 aria-hidden="true" />
        Delete account
      </Button>
      <ConfirmDialog
        open={isConfirming}
        onOpenChange={setIsConfirming}
        title="Delete your account?"
        description="Your profile and listings will be hidden from everyone. Log in again with the same phone number to restore them."
        confirmLabel="Delete account"
        pendingLabel="Deleting…"
        isPending={deleteAccount.isPending}
        errorMessage={deleteAccount.isError ? genericErrorMessage : undefined}
        onConfirm={() => void confirmDelete()}
      />
    </>
  );
}
