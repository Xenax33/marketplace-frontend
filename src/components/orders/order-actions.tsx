"use client";

import { useState } from "react";

import { z } from "zod";

import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { FormAlert } from "@/components/ui/form-alert";
import { useResetOnHide } from "@/hooks/use-reset-on-hide";
import { ApiError } from "@/lib/api/api-error";
import { genericErrorMessage } from "@/lib/forms/apply-api-errors";
import type { OrderRole } from "@/lib/order-status";
import { nextStatuses, statusActionLabels } from "@/lib/order-status";
import type { OrderDetail } from "@/lib/queries/orders";
import { useChangeOrderStatus } from "@/lib/queries/orders";

const statusErrorSchema = z.object({ status: z.array(z.string()) });

function statusErrorMessage(error: unknown) {
  const parsed = statusErrorSchema.safeParse(
    error instanceof ApiError ? error.body : null,
  );

  return parsed.success ? parsed.data.status.join(" ") : genericErrorMessage;
}

function cancelDescription(role: OrderRole, order: OrderDetail) {
  const notice =
    role === "buyer"
      ? "The seller is told and the items go back on sale."
      : "The buyer is told and the stock goes back to your listings.";
  const refund =
    order.payment.method === "card" && order.payment.status === "paid"
      ? " The card payment is refunded."
      : "";

  return `${notice}${refund}`;
}

export function OrderActions({
  role,
  order,
}: {
  role: OrderRole;
  order: OrderDetail;
}) {
  const changeStatus = useChangeOrderStatus(role, order.id);
  const [isConfirmingCancel, setIsConfirmingCancel] = useState(false);
  const allowed = nextStatuses(role, order.status);
  const forward = allowed.filter((status) => status !== "cancelled");
  const canCancel = allowed.includes("cancelled");

  useResetOnHide(() => setIsConfirmingCancel(false));

  if (allowed.length === 0) {
    return null;
  }

  async function cancelOrder() {
    const cancelled = await changeStatus
      .mutateAsync("cancelled")
      .then(() => true)
      .catch(() => false);

    if (cancelled) {
      setIsConfirmingCancel(false);
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-3">
        {forward.map((status) => (
          <Button
            key={status}
            size="lg"
            disabled={changeStatus.isPending}
            onClick={() => changeStatus.mutate(status)}
          >
            {statusActionLabels[status]}
          </Button>
        ))}
        {canCancel && (
          <Button
            variant="destructive"
            size="lg"
            disabled={changeStatus.isPending}
            onClick={() => setIsConfirmingCancel(true)}
          >
            Cancel order
          </Button>
        )}
      </div>
      {changeStatus.isError && !isConfirmingCancel && (
        <FormAlert message={statusErrorMessage(changeStatus.error)} />
      )}
      <ConfirmDialog
        open={isConfirmingCancel}
        onOpenChange={setIsConfirmingCancel}
        title="Cancel this order?"
        description={cancelDescription(role, order)}
        confirmLabel="Cancel order"
        pendingLabel="Cancelling…"
        isPending={changeStatus.isPending}
        errorMessage={
          changeStatus.isError
            ? statusErrorMessage(changeStatus.error)
            : undefined
        }
        onConfirm={() => void cancelOrder()}
      />
    </div>
  );
}
