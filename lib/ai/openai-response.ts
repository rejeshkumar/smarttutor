import { AiProviderError } from "./types";

export type ResponsesBody = {
  status?: string;
  error?: { message?: string; code?: string } | null;
  incomplete_details?: { reason?: string } | null;
  output?: Array<{
    type: string;
    content?: Array<{ type: string; text?: string; refusal?: string }>;
  }>;
};

/** The model's JSON text from a Responses API body. */
export function outputText(body: ResponsesBody): string {
  if (body.status === "incomplete") {
    throw new AiProviderError(
      body.incomplete_details?.reason === "max_output_tokens"
        ? "The chapter was too long to draft in one go. Try a shorter PDF (one chapter only)."
        : "The AI stopped before finishing the draft. Please try again.",
    );
  }
  for (const item of body.output ?? []) {
    if (item.type !== "message") continue;
    for (const part of item.content ?? []) {
      if (part.type === "refusal") throw new AiProviderError("The AI declined to draft this chapter.");
      if (part.type === "output_text" && part.text) return part.text;
    }
  }
  throw new AiProviderError("The AI returned no draft. Please try again.");
}
