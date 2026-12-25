import {
  generateAiText,
  stripModelWrapper,
  WritingAssistKeys,
} from "./writing-assist";

export type NoteAssistAction = "summarize" | "extract-actions";

export type NoteAssistRequest = {
  action: NoteAssistAction;
  text: string;
};

export type NoteSummary = {
  summary: string;
  keyPoints: string[];
};

export type NoteActions = {
  actions: string[];
};

const MAX_TEXT_CHARS = 12000;

export const parseNoteAssistBody = (
  raw: unknown
): NoteAssistRequest | { error: string } => {
  if (!raw || typeof raw !== "object") {
    return { error: "Invalid request." };
  }

  const body = raw as Record<string, unknown>;
  const action = body.action;
  const text = typeof body.text === "string" ? body.text.trim() : "";

  if (action !== "summarize" && action !== "extract-actions") {
    return { error: "Unknown note action." };
  }

  if (!text) {
    return { error: "Add some note text before using AI." };
  }

  if (text.length > MAX_TEXT_CHARS) {
    return { error: "This note is too long for AI." };
  }

  return { action, text };
};

const extractJsonObject = (value: string) => {
  const cleaned = stripModelWrapper(value);
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start === -1 || end === -1 || end <= start) {
    throw new Error("AI returned an unexpected response.");
  }

  return JSON.parse(cleaned.slice(start, end + 1)) as Record<string, unknown>;
};

const asStringList = (value: unknown) =>
  Array.isArray(value)
    ? value
        .filter((item): item is string => typeof item === "string")
        .map((item) => item.trim())
        .filter(Boolean)
    : [];

const parseSummary = (value: string): NoteSummary => {
  const data = extractJsonObject(value);
  const summary = typeof data.summary === "string" ? data.summary.trim() : "";
  const keyPoints = asStringList(data.keyPoints);

  if (!summary) {
    throw new Error("AI could not summarize this note.");
  }

  return { summary, keyPoints };
};

const parseActions = (value: string): NoteActions => {
  const data = extractJsonObject(value);
  return { actions: asStringList(data.actions) };
};

const buildPrompt = (request: NoteAssistRequest) => {
  if (request.action === "summarize") {
    return [
      "You summarize notes.",
      "Return JSON only with this shape:",
      '{"summary":"one short paragraph","keyPoints":["point one","point two"]}',
      "Keep the original language.",
      "Do not invent facts that are not in the note.",
      "",
      "Note:",
      request.text,
    ].join("\n");
  }

  return [
    "Extract action items from this note.",
    "Return JSON only with this shape:",
    '{"actions":["action one","action two"]}',
    "Use short checklist items.",
    "If there are no actions, return {\"actions\":[]}.",
    "Keep the original language.",
    "Do not invent tasks that are not implied by the note.",
    "",
    "Note:",
    request.text,
  ].join("\n");
};

export const handleNoteAssistPayload = async (
  raw: unknown,
  keys: WritingAssistKeys
): Promise<{
  status: number;
  body: {
    summary?: string;
    keyPoints?: string[];
    actions?: string[];
    error?: string;
  };
}> => {
  const parsed = parseNoteAssistBody(raw);
  if ("error" in parsed) {
    return { status: 400, body: { error: parsed.error } };
  }

  try {
    const text = await generateAiText(buildPrompt(parsed), keys);
    if (parsed.action === "summarize") {
      return { status: 200, body: parseSummary(text) };
    }

    return { status: 200, body: parseActions(text) };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Note AI failed.";
    const status = message === "AI is not configured." ? 503 : 502;
    return { status, body: { error: message } };
  }
};
