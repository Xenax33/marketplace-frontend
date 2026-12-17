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
import { emailSchema } from "@/lib/email";
import { applyApiErrors } from "@/lib/forms/apply-api-errors";
import { safeRedirectPath } from "@/lib/safe-redirect";
import { verifyOtp } from "@/lib/session/session-client";

const loginFormSchema = z.object({ email: emailSchema });

type LoginFormInput = z.input<typeof loginFormSchema>;
type LoginFormOutput = z.output<typeof loginFormSchema>;

function sendLoginCode(email: string) {
  return toRequestResult(
    publicApi.POST("/api/users/auth/login/", { body: { email } }),
  );
}

export function LoginFlow() {
  const router = useRouter();
  const [email, setEmail] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormInput, unknown, LoginFormOutput>({
    resolver: zodResolver(loginFormSchema),
  });

  async function requestCode(submitted: LoginFormOutput) {
    const result = await sendLoginCode(submitted.email);

    if (result.ok) {
      setEmail(submitted.email);
    } else {
      applyApiErrors(setError, result.errorBody, ["email"]);
    }
  }

  function goToNextPage() {
    const next = new URLSearchParams(window.location.search).get("next");
    router.replace(safeRedirectPath(next));
  }

  if (email) {
    return (
      <OtpStep
        email={email}
        submitLabel="Verify and log in"
        onVerify={(otp) => verifyOtp("login", { email, otp })}
        onVerified={goToNextPage}
        onResend={() => sendLoginCode(email)}
        onChangeEmail={() => setEmail(null)}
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
        label="Email"
        type="email"
        autoComplete="email"
        autoCapitalize="none"
        placeholder="you@example.com"
        error={errors.email?.message}
        {...register("email")}
      />
      <FormAlert message={errors.root?.serverError?.message} />
      <Button type="submit" size="lg" disabled={isSubmitting}>
        {isSubmitting ? "Sending code…" : "Send code"}
      </Button>
    </form>
  );
}
