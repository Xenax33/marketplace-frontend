"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { OtpStep } from "@/components/auth/otp-step";
import { Button } from "@/components/ui/button";
import { FormAlert } from "@/components/ui/form-alert";
import { TextField } from "@/components/ui/text-field";
import { publicApi } from "@/lib/api/public-client";
import { toRequestResult } from "@/lib/api/request-result";
import { applyApiErrors } from "@/lib/forms/apply-api-errors";
import { phoneNumberSchema } from "@/lib/phone";
import { safeRedirectPath } from "@/lib/safe-redirect";
import { verifyOtp } from "@/lib/session/session-client";

const loginFormSchema = z.object({ phone_number: phoneNumberSchema });

type LoginFormInput = z.input<typeof loginFormSchema>;
type LoginFormOutput = z.output<typeof loginFormSchema>;

function sendLoginCode(phoneNumber: string) {
  return toRequestResult(
    publicApi.POST("/api/auth/login/", {
      body: { phone_number: phoneNumber },
    }),
  );
}

export function LoginFlow() {
  const router = useRouter();
  const [phoneNumber, setPhoneNumber] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormInput, unknown, LoginFormOutput>({
    resolver: zodResolver(loginFormSchema),
  });

  async function requestCode({ phone_number }: LoginFormOutput) {
    const result = await sendLoginCode(phone_number);

    if (result.ok) {
      setPhoneNumber(phone_number);
    } else {
      applyApiErrors(setError, result.errorBody, ["phone_number"]);
    }
  }

  function goToNextPage() {
    const next = new URLSearchParams(window.location.search).get("next");
    router.replace(safeRedirectPath(next));
  }

  if (phoneNumber) {
    return (
      <OtpStep
        phoneNumber={phoneNumber}
        submitLabel="Verify and log in"
        onVerify={(otp) =>
          verifyOtp("login", { phone_number: phoneNumber, otp })
        }
        onVerified={goToNextPage}
        onResend={() => sendLoginCode(phoneNumber)}
        onChangeNumber={() => setPhoneNumber(null)}
      />
    );
  }

  return (
    <form
      noValidate
      onSubmit={(event) => void handleSubmit(requestCode)(event)}
      className="flex flex-col gap-4"
    >
      <TextField
        label="Phone number"
        type="tel"
        autoComplete="tel"
        placeholder="0300 1234567"
        error={errors.phone_number?.message}
        {...register("phone_number")}
      />
      <FormAlert message={errors.root?.serverError?.message} />
      <Button type="submit" size="lg" disabled={isSubmitting}>
        {isSubmitting ? "Sending code…" : "Send code"}
      </Button>
    </form>
  );
}
