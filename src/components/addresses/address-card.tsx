import { parsePhoneNumberFromString } from "libphonenumber-js";
import { BadgeCheck, Pencil, Star, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { countryName } from "@/lib/countries";
import type { Address } from "@/lib/queries/addresses";

type AddressCardProps = {
  address: Address;
  isSettingDefault: boolean;
  onEdit: () => void;
  onSetDefault: () => void;
  onDelete: () => void;
};

export function AddressCard({
  address,
  isSettingDefault,
  onEdit,
  onSetDefault,
  onDelete,
}: AddressCardProps) {
  const cityLine = [address.city, address.state, address.postal_code]
    .filter(Boolean)
    .join(", ");
  const phone =
    parsePhoneNumberFromString(address.phone_number)?.formatInternational() ??
    address.phone_number;

  return (
    <article className="flex flex-col gap-3 rounded-card bg-card p-4">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <h2 className="font-sans text-base font-semibold">
          {address.full_name}
        </h2>
        {address.is_default && (
          <span className="inline-flex items-center gap-1 text-sm text-sprout">
            <BadgeCheck className="size-4" aria-hidden="true" />
            Default
          </span>
        )}
      </div>
      <address className="flex flex-col text-sm text-muted-foreground not-italic">
        <span>{address.line1}</span>
        {address.line2 && <span>{address.line2}</span>}
        <span>{cityLine}</span>
        <span>{countryName(address.country)}</span>
        <span>{phone}</span>
      </address>
      <div className="-ml-3 flex flex-wrap gap-1">
        <Button variant="ghost" onClick={onEdit}>
          <Pencil aria-hidden="true" />
          Edit
        </Button>
        {!address.is_default && (
          <Button
            variant="ghost"
            disabled={isSettingDefault}
            onClick={onSetDefault}
          >
            <Star aria-hidden="true" />
            {isSettingDefault ? "Setting default…" : "Set as default"}
          </Button>
        )}
        <Button variant="ghost" className="text-destructive" onClick={onDelete}>
          <Trash2 aria-hidden="true" />
          Delete
        </Button>
      </div>
    </article>
  );
}
