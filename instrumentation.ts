import type { Instrumentation } from "next";

export function register() {}

/**
 * Every server error (pages, route handlers, server actions, proxy) is logged as one JSON line and
 * emailed to the admins at most every 15 minutes (lib/monitoring/error-alert.ts).
 */
export const onRequestError: Instrumentation.onRequestError = async (err, request, context) => {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const [{ describeError }, { reportServerError }] = await Promise.all([
    import("./lib/monitoring/report"),
    import("./lib/monitoring/error-alert"),
  ]);
  await reportServerError(describeError(err, request, context));
};
