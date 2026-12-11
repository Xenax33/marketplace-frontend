"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { parsePhoneNumberFromString } from "libphonenumber-js";
import { useAnimate, useReducedMotion } from "motion/react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { FormAlert } from "@/components/ui/form-alert";
import { TextField } from "@/components/ui/text-field";
import { useCountdown } from "@/hooks/use-countdown";
import type { RequestResult } from "@/lib/api/request-result";
import { applyApiErrors } from "@/lib/forms/apply-api-errors";

const resendCooldownSeconds = 60;

const otpFormSchema = z.object({
  otp: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Enter the 6-digit code."),
});

type OtpFormValues = z.infer<typeof otpFormSchema>;

type OtpStepProps = {
  phoneNumber: string;
  submitLabel: string;
  onVerify: (otp: string) => Promise<RequestResult>;
  onVerified: () => void;
  onResend: () => Promise<RequestResult>;
  onChangeNumber: () => void;
};

export function OtpStep({
  phoneNumber,
  submitLabel,
  onVerify,
  onVerified,
  onResend,
  onChangeNumber,
}: OtpStepProps) {
  const [fieldScope, animate] = useAnimate<HTMLDivElement>();
  const prefersReducedMotion = useReducedMotion();
  const { secondsLeft, restart } = useCountdown(resendCooldownSeconds);
  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<OtpFormValues>({ resolver: zodResolver(otpFormSchema) });

  const displayNumber =
    parsePhoneNumberFromString(phoneNumber)?.formatInternational() ??
    phoneNumber;

  function shakeField() {
    if (prefersReducedMotion) {
      return;
    }

    void animate(
      fieldScope.current,
      { x: [0, -10, 10, -6, 6, 0] },
      { duration: 0.4 },
    );
  }

  async function submitCode({ otp }: OtpFormValues) {
    const result = await onVerify(otp);

    if (result.ok) {
      onVerified();
      return;
    }

    applyApiErrors(setError, result.errorBody, ["otp"]);
    shakeField();
  }

  async function resendCode() {
    clearErrors();
    const result = await onResend();

    if (result.ok) {
      restart();
    } else {
      applyApiErrors(setError, result.errorBody, []);
    }
  }

  return (
    <form
      noValidate
      onSubmit={(event) => void handleSubmit(submitCode, shakeField)(event)}
      className="flex flex-col gap-4"
    >
      <p className="text-sm text-muted-foreground">
        We sent a 6-digit code to{" "}
        <span className="font-medium text-foreground">{displayNumber}</span>.
      </p>
      <div ref={fieldScope}>
        <TextField
          label="Verification code"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          className="text-center text-2xl tracking-[0.5em]"
          error={errors.otp?.message}
          {...register("otp")}
        />
      </div>
      <FormAlert message={errors.root?.serverError?.message} />
      <Button type="submit" size="lg" disabled={isSubmitting}>
        {isSubmitting ? "Verifying…" : submitLabel}
      </Button>
      <div className="flex items-center justify-between gap-2">
        <Button type="button" variant="ghost" onClick={onChangeNumber}>
          Change number
        </Button>
        <Button
          type="button"
          variant="ghost"
          disabled={secondsLeft > 0}
          onClick={() => void resendCode()}
        >
          {secondsLeft > 0 ? `Resend code in ${secondsLeft} s` : "Resend code"}
        </Button>
      </div>
    </form>
  );
}
