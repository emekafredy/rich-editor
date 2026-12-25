import {
  generateAiText,
  stripModelWrapper,
  WritingAssistKeys,
} from "./writing-assist";

export type NoteAssistAction =
  | "summarize"
  | "extract-actions"
  | "suggest-meta"
  | "ask";

export type NoteAssistRequest = {
  action: NoteAssistAction;
  text: string;
  question?: string;
};

export type NoteSummary = {
  summary: string;
  keyPoints: string[];
};

export type NoteActions = {
  actions: string[];
};

export type NoteMetaSuggestion = {
  title: string;
  tags: string[];
};

const MAX_TEXT_CHARS = 12000;
const MAX_QUESTION_CHARS = 500;
const MAX_TAGS = 6;

const ACTIONS: NoteAssistAction[] = [
  "summarize",
  "extract-actions",
  "suggest-meta",
  "ask",
];

export const parseNoteAssistBody = (
  raw: unknown
): NoteAssistRequest | { error: string } => {
  if (!raw || typeof raw !== "object") {
    return { error: "Invalid request." };
  }

  const body = raw as Record<string, unknown>;
  const action = body.action;
  const text = typeof body.text === "string" ? body.text.trim() : "";
  const question =
    typeof body.question === "string" ? body.question.trim() : "";

  if (!ACTIONS.includes(action as NoteAssistAction)) {
    return { error: "Unknown note action." };
  }

  if (!text) {
    return { error: "Add some note text before using AI." };
  }

  if (text.length > MAX_TEXT_CHARS) {
    return { error: "This note is too long for AI." };
  }

  if (action === "ask") {
    if (!question) {
      return { error: "Ask a question about this note." };
    }
    if (question.length > MAX_QUESTION_CHARS) {
      return { error: "That question is too long." };
    }
  }

  return {
    action: action as NoteAssistAction,
    text,
    question: action === "ask" ? question : undefined,
  };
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

const parseMeta = (value: string): NoteMetaSuggestion => {
  const data = extractJsonObject(value);
  const title = typeof data.title === "string" ? data.title.trim() : "";
  const tags = asStringList(data.tags).slice(0, MAX_TAGS);

  if (!title) {
    throw new Error("AI could not suggest a title for this note.");
  }

  return { title, tags };
};

const parseAnswer = (value: string) => {
  const data = extractJsonObject(value);
  const answer = typeof data.answer === "string" ? data.answer.trim() : "";
  if (!answer) {
    throw new Error("AI could not answer that question.");
  }
  return { answer };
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

  if (request.action === "extract-actions") {
    return [
      "Extract action items from this note.",
      "Return JSON only with this shape:",
      '{"actions":["action one","action two"]}',
      "Use short checklist items.",
      'If there are no actions, return {"actions":[]}.',
      "Keep the original language.",
      "Do not invent tasks that are not implied by the note.",
      "",
      "Note:",
      request.text,
    ].join("\n");
  }

  if (request.action === "suggest-meta") {
    return [
      "Suggest a short title and a few tags for this note.",
      "Return JSON only with this shape:",
      '{"title":"short title","tags":["tag one","tag two"]}',
      "Use 2 to 5 short tags.",
      "Keep the original language.",
      "Do not invent topics that are not in the note.",
      "",
      "Note:",
      request.text,
    ].join("\n");
  }

  return [
    "Answer the question using only this note.",
    "Return JSON only with this shape:",
    '{"answer":"short answer"}',
    "If the note does not contain the answer, say that clearly.",
    "Keep the original language.",
    "Do not invent facts that are not in the note.",
    "",
    "Question:",
    request.question || "",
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
    title?: string;
    tags?: string[];
    answer?: string;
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
    if (parsed.action === "extract-actions") {
      return { status: 200, body: parseActions(text) };
    }
    if (parsed.action === "suggest-meta") {
      return { status: 200, body: parseMeta(text) };
    }

    return { status: 200, body: parseAnswer(text) };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Note AI failed.";
    const status = message === "AI is not configured." ? 503 : 502;
    return { status, body: { error: message } };
  }
};
