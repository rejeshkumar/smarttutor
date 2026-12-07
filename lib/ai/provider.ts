import "server-only";
import { anthropicProvider } from "./anthropic";
import { geminiProvider } from "./gemini";
import { openAiProvider } from "./openai";
import type { AiProvider } from "./types";

export { AiProviderError } from "./types";
export type { AiProvider, DraftRequest } from "./types";

/** Providers in order of preference when AI_PROVIDER isn't set. */
const PROVIDERS: Record<string, AiProvider> = {
  gemini: geminiProvider,
  anthropic: anthropicProvider,
  openai: openAiProvider,
};

/**
 * The provider to use, or null when AI drafting is not set up on this server. AI_PROVIDER
 * picks one by name; otherwise the first provider with an API key wins (Gemini, then Claude, then OpenAI).
 */
export function aiProvider(): AiProvider | null {
  const name = process.env.AI_PROVIDER?.trim().toLowerCase();
  if (name) {
    const chosen = PROVIDERS[name];
    return chosen?.configured() ? chosen : null;
  }
  return Object.values(PROVIDERS).find((p) => p.configured()) ?? null;
}
