/**
 * Pure helpers for server error reports (no I/O), so they can be unit tested.
 */

/** Errors Next.js throws on purpose to redirect or show a 404; they are not faults. */
const CONTROL_FLOW = ["NEXT_REDIRECT", "NEXT_NOT_FOUND", "NEXT_HTTP_ERROR_FALLBACK", "DYNAMIC_SERVER_USAGE", "BAILOUT_TO_CLIENT_SIDE_RENDERING"];

export type ErrorReport = {
  message: string;
  digest?: string;
  name: string;
  stack?: string;
  method: string;
  /** Path without the query string, which can hold sign-in tokens. */
  path: string;
  routePath: string;
  routeType: string;
};

export function describeError(
  err: unknown,
  request: { path: string; method: string },
  context: { routePath: string; routeType: string },
): ErrorReport {
  const e = err instanceof Error ? err : null;
  const digest =
    typeof err === "object" && err !== null && "digest" in err ? String((err as { digest: unknown }).digest) : undefined;
  return {
    message: e?.message ?? String(err),
    digest,
    name: e?.name ?? typeof err,
    stack: e?.stack?.split("\n").slice(0, 8).join("\n"),
    method: request.method,
    path: request.path.split("?")[0],
    routePath: context.routePath,
    routeType: context.routeType,
  };
}

export function isControlFlow(report: Pick<ErrorReport, "digest" | "message">): boolean {
  return CONTROL_FLOW.some((c) => report.digest?.startsWith(c) || report.message === c);
}

/** One email for a batch of errors: the first in full, then a count of the rest. */
export function alertEmail(first: ErrorReport, alsoSince: number, site: string): { subject: string; text: string } {
  const more = alsoSince > 0 ? `\n\n${alsoSince} more server error(s) happened since the last alert. See Vercel > Logs.` : "";
  return {
    subject: `SmartTutor error: ${first.routePath} (${first.routeType})`,
    text: `A page or action on SmartTutor failed for a user.

Where: ${first.method} ${first.path}
Route: ${first.routePath} (${first.routeType})
Error: ${first.name}: ${first.message}${first.digest ? `\nDigest: ${first.digest} (search for it in Vercel > Logs)` : ""}

${first.stack ?? ""}${more}

You get at most one of these emails every 15 minutes. ${site}`,
  };
}
