import "server-only";
import { openAiProvider } from "./openai";
import type { AiProvider } from "./types";

export { AiProviderError } from "./types";
export type { AiProvider, DraftRequest } from "./types";

const PROVIDERS: Record<string, AiProvider> = {
  openai: openAiProvider,
};

/** The configured provider, or null when AI drafting is not set up on this server. */
export function aiProvider(): AiProvider | null {
  const name = (process.env.AI_PROVIDER ?? "openai").trim().toLowerCase();
  const provider = PROVIDERS[name];
  return provider?.configured() ? provider : null;
}
