import { AiProviderError } from "./types";

/** The parts of a Claude Messages API response this app reads. */
export type ClaudeReply = {
  stop_reason: string | null;
  content: Array<{ type: string; text?: string }>;
};

/** The JSON text of Claude's draft, or an error an admin can act on. */
export function claudeOutputText(reply: ClaudeReply): string {
  if (reply.stop_reason === "refusal") throw new AiProviderError("Claude declined to draft this chapter.");
  if (reply.stop_reason === "max_tokens") {
    throw new AiProviderError("The chapter was too long to draft in one go. Try a shorter PDF (one chapter only).");
  }
  const text = reply.content
    .filter((block) => block.type === "text" && block.text)
    .map((block) => block.text)
    .join("");
  if (!text) throw new AiProviderError("Claude returned no draft. Please try again.");
  return text;
}
