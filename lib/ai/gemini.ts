import "server-only";
import { ApiError, GoogleGenAI } from "@google/genai";
import { geminiOutputText } from "./gemini-response";
import { AiProviderError, type AiProvider, type JsonRequest } from "./types";

/** Default model (on Google's free tier); override with GEMINI_MODEL. */
export const DEFAULT_GEMINI_MODEL = "gemini-3.8-flash";
/** Stay under the 300 s Vercel function limit with room to save the result. */
const TIMEOUT_MS = 270_000;
/** Google answers "high demand" (503) or a server error quickly; wait and try again within the budget. */
const RETRY_DELAYS_MS = [5_000, 15_000, 30_000];
const RETRYABLE_STATUS = new Set([500, 502, 503, 504]);
/** Only retry if a full draft (usually 1-3 minutes) still fits in what's left. */
const MIN_TIME_FOR_ATTEMPT_MS = 150_000;

const toBase64 = (b: Uint8Array) => Buffer.from(b.buffer, b.byteOffset, b.byteLength).toString("base64");
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export const geminiProvider: AiProvider = {
  label: "Google Gemini",
  configured: () => Boolean(process.env.GEMINI_API_KEY),

  async generateJson({ system, prompt, pdf, images, schema, maxOutputTokens }: JsonRequest): Promise<unknown> {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) throw new AiProviderError("AI drafting isn't set up yet: GEMINI_API_KEY is missing.");
    const model = process.env.GEMINI_MODEL?.trim() || DEFAULT_GEMINI_MODEL;
    const startedAt = Date.now();
    const request = (timeout: number) => {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          timeout,
          ...(process.env.GEMINI_BASE_URL ? { baseUrl: process.env.GEMINI_BASE_URL } : {}),
        },
      });
      return ai.models.generateContent({
        model,
        contents: [
          {
            role: "user",
            parts: [
              ...(pdf
                ? [
                    {
                      inlineData: {
                        mimeType: "application/pdf",
                        data: Buffer.from(pdf.bytes.buffer, pdf.bytes.byteOffset, pdf.bytes.byteLength).toString("base64"),
                      },
                    },
                  ]
                : []),
              ...(images ?? []).map((img) => ({
                inlineData: { mimeType: img.mimeType, data: toBase64(img.bytes) },
              })),
              { text: prompt },
            ],
          },
        ],
        config: {
          systemInstruction: system,
          responseMimeType: "application/json",
          responseJsonSchema: schema,
          maxOutputTokens: maxOutputTokens ?? 65536,
        },
      });
    };

    let reply;
    try {
      for (let attempt = 0; ; attempt++) {
        try {
          reply = await request(TIMEOUT_MS - (Date.now() - startedAt));
          break;
        } catch (e) {
          const delay = RETRY_DELAYS_MS[attempt];
          const retryable = e instanceof ApiError && RETRYABLE_STATUS.has(e.status);
          if (!retryable || delay === undefined) throw e;
          if (TIMEOUT_MS - (Date.now() - startedAt) - delay < MIN_TIME_FOR_ATTEMPT_MS) throw e;
          console.warn("Gemini busy, retrying", e.status, `attempt ${attempt + 2}`);
          await sleep(delay);
        }
      }
    } catch (e) {
      if (e instanceof ApiError) {
        console.error("Gemini draft failed", e.status, e.message);
        if (e.status === 400 && /api key/i.test(e.message)) {
          throw new AiProviderError("The Gemini API key was rejected. Check GEMINI_API_KEY.");
        }
        if (e.status === 401 || e.status === 403) {
          throw new AiProviderError("The Gemini API key was rejected. Check GEMINI_API_KEY.");
        }
        if (e.status === 402) {
          throw new AiProviderError(
            "Gemini's prepaid credits are used up. Top up the project's billing in Google AI Studio (ai.studio/projects), then try again.",
          );
        }
        if (e.status === 429) {
          throw new AiProviderError(
            "Gemini's free-tier limit was reached. Wait a minute (or until tomorrow for the daily limit) and try again.",
          );
        }
        if (e.status === 404) {
          throw new AiProviderError(`Gemini doesn't know the model "${model}". Check GEMINI_MODEL.`);
        }
        if (e.status === 400) {
          throw new AiProviderError(`Gemini rejected the request (model "${model}"). The PDF may be too large (50 MB max).`);
        }
        if (RETRYABLE_STATUS.has(e.status)) {
          throw new AiProviderError(
            "Google's Gemini servers are busy right now (high demand). Nothing was saved. Try again in a few minutes.",
          );
        }
        throw new AiProviderError("Gemini had a problem. Please try again.");
      }
      if (e instanceof Error && /abort|timeout/i.test(`${e.name} ${e.message}`)) {
        throw new AiProviderError("Gemini took too long. Please try again, or upload a shorter PDF.");
      }
      throw e;
    }

    let json: unknown;
    try {
      json = JSON.parse(geminiOutputText(reply));
    } catch (e) {
      if (e instanceof AiProviderError) throw e;
      throw new AiProviderError("Gemini returned a draft that couldn't be read. Please try again.");
    }
    return json;
  },
};
