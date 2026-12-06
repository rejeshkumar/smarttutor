import { unstable_rethrow } from "next/navigation";
import { connection } from "next/server";
import { ZodError } from "zod";

export type ErrorCode =
  | "validation_error"
  | "unauthenticated"
  | "forbidden"
  | "not_found"
  | "conflict"
  | "rate_limited"
  | "internal_error";

const STATUS: Record<ErrorCode, number> = {
  validation_error: 400,
  unauthenticated: 401,
  forbidden: 403,
  not_found: 404,
  conflict: 409,
  rate_limited: 429,
  internal_error: 500,
};

export class ApiError extends Error {
  constructor(
    public code: ErrorCode,
    message: string,
  ) {
    super(message);
  }
}

/** Consistent error envelope: { error: { code, message, requestId } }. */
export function errorResponse(code: ErrorCode, message: string, requestId = crypto.randomUUID()) {
  return Response.json({ error: { code, message, requestId } }, { status: STATUS[code] });
}

/** Wrap a route handler so thrown errors map to the standard envelope without leaking internals. */
export function withErrors<Args extends unknown[]>(
  handler: (...args: Args) => Promise<Response>,
): (...args: Args) => Promise<Response> {
  return async (...args: Args) => {
    // User-scoped API: always render per request, never prerender.
    await connection();
    const requestId = crypto.randomUUID();
    try {
      return await handler(...args);
    } catch (err) {
      unstable_rethrow(err);
      if (err instanceof ApiError) return errorResponse(err.code, err.message, requestId);
      if (err instanceof ZodError) {
        return errorResponse("validation_error", "Request body is invalid.", requestId);
      }
      if (err instanceof SyntaxError) {
        return errorResponse("validation_error", "Request body must be JSON.", requestId);
      }
      console.error(`[${requestId}] unhandled error`, err instanceof Error ? err.message : "unknown");
      return errorResponse("internal_error", "Something went wrong.", requestId);
    }
  };
}
