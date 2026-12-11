import type { Metadata } from "next";
import Link from "next/link";

import { AuthCard } from "@/components/auth/auth-card";
import { SignupFlow } from "@/components/auth/signup-flow";

export const metadata: Metadata = { title: "Create an account" };

export default function SignupPage() {
  return (
    <AuthCard
      title="Create your account"
      description="Buy and sell with people near you."
      footer={
        <>
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-medium text-sprout underline-offset-4 hover:underline"
          >
            Log in
          </Link>
        </>
      }
    >
      <SignupFlow />
    </AuthCard>
  );
}
