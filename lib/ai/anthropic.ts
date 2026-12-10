import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { claudeOutputText } from "./anthropic-response";
import { AiProviderError, type AiProvider, type JsonRequest } from "./types";

/** Default model; override with ANTHROPIC_MODEL (e.g. claude-sonnet-5-5 to spend less). */
export const DEFAULT_CLAUDE_MODEL = "claude-opus-5-5";
type Effort = "low" | "medium" | "high" | "xhigh" | "max";
const EFFORTS: Effort[] = ["low", "medium", "high", "xhigh", "max"];
/** Stay under the 300 s Vercel function limit with room to save the result. A retry wouldn't fit. */
const TIMEOUT_MS = 270_000;

export const anthropicProvider: AiProvider = {
  label: "Claude",
  configured: () => Boolean(process.env.ANTHROPIC_API_KEY),

  async generateJson({ system, prompt, pdf, images, schema, maxOutputTokens }: JsonRequest): Promise<unknown> {
    if (!process.env.ANTHROPIC_API_KEY) {
      throw new AiProviderError("AI drafting isn't set up yet: ANTHROPIC_API_KEY is missing.");
    }
    const model = process.env.ANTHROPIC_MODEL?.trim() || DEFAULT_CLAUDE_MODEL;
    const effortSetting = process.env.ANTHROPIC_EFFORT?.trim() as Effort | undefined;
    const effort: Effort = effortSetting && EFFORTS.includes(effortSetting) ? effortSetting : "medium";
    const client = new Anthropic({ timeout: TIMEOUT_MS, maxRetries: 0 });

    let reply;
    try {
      // Streaming keeps a long draft from hitting HTTP timeouts; finalMessage() gathers it.
      reply = await client.beta.messages
        .stream({
          model,
          max_tokens: maxOutputTokens ?? 64000,
          // If Claude's safety checks decline, retry the same request on a suitable model.
          betas: ["server-side-fallback-2026-07-01"],
          fallbacks: "default",
          system: system,
          output_config: { effort, format: { type: "json_schema", schema: schema } },
          messages: [
            {
              role: "user",
              content: [
                ...(pdf
                  ? [
                      {
                        type: "document" as const,
                        title: pdf.fileName,
                        source: {
                          type: "base64" as const,
                          media_type: "application/pdf" as const,
                          data: Buffer.from(pdf.bytes.buffer, pdf.bytes.byteOffset, pdf.bytes.byteLength).toString("base64"),
                        },
                      },
                    ]
                  : []),
                ...(images ?? []).map((img) => ({
                  type: "image" as const,
                  source: {
                    type: "base64" as const,
                    media_type: img.mimeType,
                    data: Buffer.from(img.bytes.buffer, img.bytes.byteOffset, img.bytes.byteLength).toString("base64"),
                  },
                })),
                { type: "text" as const, text: prompt },
              ],
            },
          ],
        })
        .finalMessage();
    } catch (e) {
      if (e instanceof Anthropic.AuthenticationError) {
        throw new AiProviderError("The Claude API key was rejected. Check ANTHROPIC_API_KEY.");
      }
      if (e instanceof Anthropic.PermissionDeniedError) {
        throw new AiProviderError("This Claude API key can't use that model. Check ANTHROPIC_MODEL or the key's workspace.");
      }
      if (e instanceof Anthropic.RateLimitError) {
        throw new AiProviderError("Claude is rate limiting this account. Try again in a minute.");
      }
      if (e instanceof Anthropic.BadRequestError) {
        console.error("Claude draft rejected", e.message);
        const credit = /credit balance/i.test(e.message);
        throw new AiProviderError(
          credit
            ? "The Claude account is out of credit. Add credit at console.anthropic.com (Billing)."
            : `Claude rejected the request (model "${model}"). The PDF may be too large (32 MB / 600 pages max).`,
        );
      }
      if (e instanceof Anthropic.APIConnectionTimeoutError) {
        throw new AiProviderError("Claude took too long. Please try again, or upload a shorter PDF.");
      }
      if (e instanceof Anthropic.APIError) {
        console.error("Claude draft failed", e.status, e.message);
        throw new AiProviderError("Claude had a problem. Please try again.");
      }
      throw e;
    }

    let json: unknown;
    try {
      json = JSON.parse(claudeOutputText(reply));
    } catch (e) {
      if (e instanceof AiProviderError) throw e;
      throw new AiProviderError("Claude returned a draft that couldn't be read. Please try again.");
    }
    return json;
  },
};
