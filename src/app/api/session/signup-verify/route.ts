import type { NextRequest } from "next/server";

import { publicApi } from "@/lib/api/public-client";
import {
  invalidRequestResponse,
  readOtpVerifyBody,
  startSessionFrom,
} from "@/lib/session/server";

export async function POST(request: NextRequest) {
  const body = await readOtpVerifyBody(request);

  if (!body) {
    return invalidRequestResponse();
  }

  return startSessionFrom(
    await publicApi.POST("/api/users/auth/signup/verify/", { body }),
  );
}
