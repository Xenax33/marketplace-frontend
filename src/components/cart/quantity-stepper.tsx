"use client";

import { Minus, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";

type QuantityStepperProps = {
  quantity: number;
  max: number;
  label: string;
  disabled?: boolean;
  onChange: (quantity: number) => void;
};

export function QuantityStepper({
  quantity,
  max,
  label,
  disabled = false,
  onChange,
}: QuantityStepperProps) {
  return (
    <div
      role="group"
      aria-label={`Quantity of ${label}`}
      className="inline-flex items-center rounded-full border border-input"
    >
      <Button
        variant="ghost"
        size="icon"
        aria-label={`Decrease quantity of ${label}`}
        disabled={disabled || quantity <= 1}
        onClick={() => onChange(quantity - 1)}
      >
        <Minus aria-hidden="true" />
      </Button>
      <output
        aria-live="polite"
        className="min-w-8 text-center font-medium tabular-nums"
      >
        {quantity}
      </output>
      <Button
        variant="ghost"
        size="icon"
        aria-label={`Increase quantity of ${label}`}
        disabled={disabled || quantity >= max}
        onClick={() => onChange(quantity + 1)}
      >
        <Plus aria-hidden="true" />
      </Button>
    </div>
  );
}
