import type { Metadata } from "next";
import Link from "next/link";

import { AuthCard } from "@/components/auth/auth-card";
import { LoginFlow } from "@/components/auth/login-flow";

export const metadata: Metadata = { title: "Log in" };

export default function LoginPage() {
  return (
    <AuthCard
      title="Log in"
      description="We'll email you a 6-digit code."
      footer={
        <>
          New to Grove?{" "}
          <Link
            href="/signup"
            className="font-medium text-sprout underline-offset-4 hover:underline"
          >
            Create an account
          </Link>
        </>
      }
    >
      <LoginFlow />
    </AuthCard>
  );
}
