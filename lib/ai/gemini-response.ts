import { AiProviderError } from "./types";

/** The parts of a Gemini generateContent response this app reads. */
export type GeminiReply = {
  promptFeedback?: { blockReason?: string } | null;
  candidates?: Array<{
    finishReason?: string;
    content?: { parts?: Array<{ text?: string; thought?: boolean }> } | null;
  }> | null;
};

/** The JSON text of Gemini's draft, or an error an admin can act on. */
export function geminiOutputText(reply: GeminiReply): string {
  if (reply.promptFeedback?.blockReason) {
    throw new AiProviderError("Gemini declined to read this PDF. Try a different copy of the chapter.");
  }
  const candidate = reply.candidates?.[0];
  switch (candidate?.finishReason) {
    case "MAX_TOKENS":
      throw new AiProviderError("The chapter was too long to draft in one go. Try a shorter PDF (one chapter only).");
    case "RECITATION":
      throw new AiProviderError(
        "Gemini stopped because its draft followed the book's wording too closely. Please try again.",
      );
    case "SAFETY":
    case "PROHIBITED_CONTENT":
    case "BLOCKLIST":
    case "SPII":
      throw new AiProviderError("Gemini declined to draft this chapter.");
  }
  const text = (candidate?.content?.parts ?? [])
    .filter((part) => !part.thought && part.text)
    .map((part) => part.text)
    .join("");
  if (!text) throw new AiProviderError("Gemini returned no draft. Please try again.");
  return text;
}
