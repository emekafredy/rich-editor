import { handleNoteAssistPayload } from "../server/note-assist";
import { WritingAssistKeys } from "../server/writing-assist";

type ApiRequest = {
  method?: string;
  body?: unknown;
};

type ApiResponse = {
  status: (code: number) => ApiResponse;
  json: (body: unknown) => void;
};

const readKeys = (): WritingAssistKeys => ({
  gemini: process.env.GEMINI_API_KEY,
  groq: process.env.GROQ_CONSOLE_API_KEY,
});

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed." });
    return;
  }

  let payload = req.body;
  if (typeof payload === "string") {
    try {
      payload = JSON.parse(payload);
    } catch {
      res.status(400).json({ error: "Invalid request." });
      return;
    }
  }

  const result = await handleNoteAssistPayload(payload, readKeys());
  res.status(result.status).json(result.body);
}
