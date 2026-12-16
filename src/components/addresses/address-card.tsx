import { parsePhoneNumberFromString } from "libphonenumber-js";
import { Pencil, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { countryName } from "@/lib/countries";
import type { Address } from "@/lib/queries/address";

type AddressCardProps = {
  address: Address;
  onEdit: () => void;
  onDelete: () => void;
};

export function AddressCard({ address, onEdit, onDelete }: AddressCardProps) {
  const cityLine = [address.city, address.state, address.postal_code]
    .filter(Boolean)
    .join(", ");
  const phone =
    parsePhoneNumberFromString(address.phone_number)?.formatInternational() ??
    address.phone_number;

  return (
    <article className="flex flex-col gap-3 rounded-card bg-card p-4">
      <h2 className="font-sans text-base font-semibold">{address.full_name}</h2>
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
        <Button variant="ghost" className="text-destructive" onClick={onDelete}>
          <Trash2 aria-hidden="true" />
          Delete
        </Button>
      </div>
    </article>
  );
}
