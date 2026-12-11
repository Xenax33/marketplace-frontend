import { genericErrorMessage } from "@/lib/forms/apply-api-errors";

export type RequestResult = { ok: true } | { ok: false; errorBody: unknown };

export async function toRequestResult(
  request: Promise<{ error?: unknown; response: Response }>,
): Promise<RequestResult> {
  try {
    const { error, response } = await request;

    return response.ok ? { ok: true } : { ok: false, errorBody: error };
  } catch {
    return { ok: false, errorBody: { detail: genericErrorMessage } };
  }
}
