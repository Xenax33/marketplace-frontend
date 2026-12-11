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
import { verifyOtp } from "@/lib/session/session-client";

const signupFormSchema = z.object({
  username: z.string().trim().min(1, "Choose a username."),
  password: z.string().min(1, "Choose a password."),
  phone_number: phoneNumberSchema,
});

type SignupFormInput = z.input<typeof signupFormSchema>;
type SignupFormOutput = z.output<typeof signupFormSchema>;

function sendSignupCode(details: SignupFormOutput) {
  return toRequestResult(
    publicApi.POST("/api/auth/signup/", { body: details }),
  );
}

export function SignupFlow() {
  const router = useRouter();
  const [details, setDetails] = useState<SignupFormOutput | null>(null);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<SignupFormInput, unknown, SignupFormOutput>({
    resolver: zodResolver(signupFormSchema),
  });

  async function requestCode(submitted: SignupFormOutput) {
    const result = await sendSignupCode(submitted);

    if (result.ok) {
      setDetails(submitted);
    } else {
      applyApiErrors(setError, result.errorBody, [
        "username",
        "password",
        "phone_number",
      ]);
    }
  }

  if (details) {
    return (
      <OtpStep
        phoneNumber={details.phone_number}
        submitLabel="Verify and create account"
        onVerify={(otp) =>
          verifyOtp("signup", { phone_number: details.phone_number, otp })
        }
        onVerified={() => router.replace("/")}
        onResend={() => sendSignupCode(details)}
        onChangeNumber={() => setDetails(null)}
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
        label="Username"
        autoComplete="username"
        autoCapitalize="none"
        error={errors.username?.message}
        {...register("username")}
      />
      <TextField
        label="Password"
        type="password"
        autoComplete="new-password"
        error={errors.password?.message}
        {...register("password")}
      />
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
