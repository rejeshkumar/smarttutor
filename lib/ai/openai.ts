import "server-only";
import { CHAPTER_DRAFT_JSON_SCHEMA, ChapterDraft, chapterDraftInstructions } from "./chapter-draft";
import { outputText, type ResponsesBody } from "./openai-response";
import { AiProviderError, type AiProvider, type DraftRequest } from "./types";

/** Default model; override with OPENAI_MODEL in the server environment. */
export const DEFAULT_OPENAI_MODEL = "gpt-6.2-sol";
/** OPENAI_BASE_URL lets the server go through a proxy or gateway. */
const endpoint = () => `${(process.env.OPENAI_BASE_URL?.trim() || "https://api.openai.com/v1").replace(/\/+$/, "")}/responses`;
/** Stay under the 300 s Vercel function limit with room to save the result. */
const TIMEOUT_MS = 270_000;

function toBase64(bytes: Uint8Array): string {
  return Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength).toString("base64");
}

export const openAiProvider: AiProvider = {
  label: "OpenAI",
  configured: () => Boolean(process.env.OPENAI_API_KEY),

  async draftChapter({ chapter, pdf }: DraftRequest): Promise<ChapterDraft> {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) throw new AiProviderError("AI drafting isn't set up yet: OPENAI_API_KEY is missing.");
    const model = process.env.OPENAI_MODEL?.trim() || DEFAULT_OPENAI_MODEL;
    const effort = process.env.OPENAI_REASONING_EFFORT?.trim() || "low";

    let response: Response;
    try {
      response = await fetch(endpoint(), {
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
        signal: AbortSignal.timeout(TIMEOUT_MS),
        body: JSON.stringify({
          model,
          store: false,
          ...(effort === "none" ? {} : { reasoning: { effort } }),
          instructions: chapterDraftInstructions(chapter),
          input: [
            {
              role: "user",
              content: [
                {
                  type: "input_file",
                  filename: pdf.fileName,
                  file_data: `data:application/pdf;base64,${toBase64(pdf.bytes)}`,
                },
                { type: "input_text", text: "Draft this chapter." },
              ],
            },
          ],
          text: {
            format: { type: "json_schema", name: "chapter_draft", strict: true, schema: CHAPTER_DRAFT_JSON_SCHEMA },
          },
        }),
      });
    } catch (e) {
      if (e instanceof DOMException && (e.name === "TimeoutError" || e.name === "AbortError")) {
        throw new AiProviderError("The AI took too long. Please try again, or upload a shorter PDF.");
      }
      throw e;
    }

    const body = (await response.json().catch(() => ({}))) as ResponsesBody;
    if (!response.ok) {
      console.error("OpenAI draft failed", response.status, body.error?.message);
      if (response.status === 401) throw new AiProviderError("The OpenAI API key was rejected. Check OPENAI_API_KEY.");
      if (response.status === 429) {
        throw new AiProviderError("OpenAI is rate limiting or the account is out of credit. Try again later.");
      }
      if (response.status === 404 || response.status === 400) {
        throw new AiProviderError(`OpenAI rejected the request (model "${model}"). Check OPENAI_MODEL.`);
      }
      throw new AiProviderError("OpenAI had a problem. Please try again.");
    }

    let json: unknown;
    try {
      json = JSON.parse(outputText(body));
    } catch (e) {
      if (e instanceof AiProviderError) throw e;
      throw new AiProviderError("The AI returned a draft that couldn't be read. Please try again.");
    }
    const parsed = ChapterDraft.safeParse(json);
    if (!parsed.success) {
      console.error("OpenAI draft failed validation", parsed.error.issues.slice(0, 5));
      throw new AiProviderError("The AI's draft was incomplete. Please try again.");
    }
    return parsed.data;
  },
};
