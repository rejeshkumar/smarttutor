/** One structured-output request: instructions, an optional PDF, and the JSON Schema the reply must match. */
export type JsonRequest = {
  system: string;
  prompt: string;
  /** Left out for text-only requests (e.g. picking animations from page titles). */
  pdf?: { fileName: string; bytes: Uint8Array };
  /** More PDFs sent after the first, in order (e.g. a question paper and its marking scheme). */
  morePdfs?: Array<{ fileName: string; bytes: Uint8Array }>;
  /** Pictures sent before the prompt, in order (e.g. photos of handwritten answers). */
  images?: Array<{ mimeType: "image/jpeg" | "image/png" | "image/webp"; bytes: Uint8Array }>;
  /** Cap on the reply's length, for short answers (providers have a large default). */
  maxOutputTokens?: number;
  schema: Record<string, unknown>;
  /** A short snake_case name for the schema (some providers require one). */
  schemaName: string;
};

/**
 * One AI provider. Add another by implementing this and listing it in PROVIDERS
 * (lib/ai/provider.ts); pick it with the AI_PROVIDER environment variable. Providers only
 * transport: what to ask and how to validate the answer live in lib/ai/draft.ts.
 */
export interface AiProvider {
  /** Name shown to admins, e.g. "Claude". */
  label: string;
  /** True when the server has what it needs (API key) to call this provider. */
  configured(): boolean;
  /** Returns the parsed JSON reply, or throws AiProviderError with an admin-safe message. */
  generateJson(request: JsonRequest): Promise<unknown>;
}

/** Thrown with a message that is safe to show to an admin. */
export class AiProviderError extends Error {
  /** "out_of_credit": the AI account has no money left, so every request fails until it is topped up. */
  constructor(
    message: string,
    readonly reason?: "out_of_credit",
  ) {
    super(message);
  }
}

/** Every PDF of a request, in order. */
export function requestPdfs(request: Pick<JsonRequest, "pdf" | "morePdfs">): Array<{ fileName: string; bytes: Uint8Array }> {
  return [...(request.pdf ? [request.pdf] : []), ...(request.morePdfs ?? [])];
}
