export type WritingAssistAction =
  | "continue"
  | "rewrite"
  | "shorten"
  | "expand"
  | "grammar"
  | "tone";

export type WritingAssistTone =
  | "professional"
  | "casual"
  | "friendly"
  | "formal";

export type WritingAssistRequest = {
  action: WritingAssistAction;
  text: string;
  tone?: WritingAssistTone;
};

export type WritingAssistKeys = {
  gemini?: string;
  groq?: string;
};

const ACTIONS: WritingAssistAction[] = [
  "continue",
  "rewrite",
  "shorten",
  "expand",
  "grammar",
  "tone",
];

const TONES: WritingAssistTone[] = [
  "professional",
  "casual",
  "friendly",
  "formal",
];

const MAX_TEXT_CHARS = 12000;
const GEMINI_MODELS = [
  "gemini-3.5-flash-lite",
  "gemini-3.8-flash",
  "gemini-3.5-flash",
];
const GROQ_MODELS = ["qwen/qwen3.8-27b", "openai/gpt-oss-20b"];
const PROVIDER_TIMEOUT_MS = 12000;

const withTimeout = (timeoutMs: number) => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  return {
    signal: controller.signal,
    clear: () => clearTimeout(timer),
  };
};

const ACTION_INSTRUCTIONS: Record<WritingAssistAction, string> = {
  continue:
    "Continue the writing in the same language, voice, and style. Return only the new continuation, not the original text.",
  rewrite:
    "Rewrite the text so it is clearer and smoother. Keep the original meaning, language, and approximate length.",
  shorten:
    "Shorten the text while keeping the key points. Keep the original language.",
  expand:
    "Expand the text with useful detail while keeping the original meaning and language.",
  grammar:
    "Fix grammar, spelling, and punctuation. Keep the original wording and language wherever possible.",
  tone: "Rewrite the text in the requested tone. Keep the original meaning and language.",
};

const cleanKey = (value?: string) => {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
};

export const parseWritingAssistBody = (
  raw: unknown
): WritingAssistRequest | { error: string } => {
  if (!raw || typeof raw !== "object") {
    return { error: "Invalid request." };
  }

  const body = raw as Record<string, unknown>;
  const action = body.action;
  const text = typeof body.text === "string" ? body.text.trim() : "";
  const tone = body.tone;

  if (!ACTIONS.includes(action as WritingAssistAction)) {
    return { error: "Unknown writing action." };
  }

  if (!text) {
    return { error: "Add some text before using writing assist." };
  }

  if (text.length > MAX_TEXT_CHARS) {
    return { error: "This note is too long for writing assist." };
  }

  if (action === "tone") {
    if (!TONES.includes(tone as WritingAssistTone)) {
      return { error: "Choose a tone." };
    }

    return {
      action,
      text,
      tone: tone as WritingAssistTone,
    };
  }

  return {
    action: action as WritingAssistAction,
    text,
  };
};

const buildPrompt = (request: WritingAssistRequest) => {
  const toneLine =
    request.action === "tone" && request.tone
      ? `Tone: ${request.tone}.`
      : "";

  return [
    "You are a writing assistant inside a notes app.",
    ACTION_INSTRUCTIONS[request.action],
    toneLine,
    "Return only the resulting text.",
    "Do not add quotes, labels, markdown fences, or commentary.",
    "",
    "Text:",
    request.text,
  ]
    .filter(Boolean)
    .join("\n");
};

export const stripModelWrapper = (value: string) => {
  const trimmed = value.trim();
  const fenced = trimmed.match(/^```(?:\w+)?\n?([\s\S]*?)\n?```$/);
  return (fenced ? fenced[1] : trimmed).trim();
};

const extractGeminiText = (data: unknown) => {
  const parts =
    (
      data as {
        candidates?: Array<{
          content?: { parts?: Array<{ text?: string; thought?: boolean }> };
        }>;
      }
    )?.candidates?.[0]?.content?.parts || [];

  return stripModelWrapper(
    parts
      .filter((part) => !part.thought && part.text)
      .map((part) => part.text)
      .join("")
  );
};

const extractGroqText = (data: unknown) => {
  const content = (
    data as { choices?: Array<{ message?: { content?: string } }> }
  )?.choices?.[0]?.message?.content;

  return typeof content === "string" ? stripModelWrapper(content) : "";
};

const callGemini = async (
  apiKey: string,
  model: string,
  prompt: string,
  withThinking: boolean
) => {
  const generationConfig: Record<string, unknown> = {
    temperature: 0.4,
    maxOutputTokens: 2048,
  };

  if (withThinking) {
    generationConfig.thinkingConfig = { thinkingLevel: "LOW" };
  }

  const timeout = withTimeout(PROVIDER_TIMEOUT_MS);

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          generationConfig,
        }),
        signal: timeout.signal,
      }
    );

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      return { ok: false as const, retryWithoutThinking: withThinking };
    }

    const text = extractGeminiText(data);
    return text
      ? { ok: true as const, text }
      : { ok: false as const, retryWithoutThinking: false };
  } finally {
    timeout.clear();
  }
};

const callGroq = async (apiKey: string, model: string, prompt: string) => {
  const timeout = withTimeout(PROVIDER_TIMEOUT_MS);

  try {
    const response = await fetch(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          temperature: 0.4,
          max_tokens: 2048,
          messages: [
            {
              role: "system",
              content: "Reply with the requested output only.",
            },
            { role: "user", content: prompt },
          ],
        }),
        signal: timeout.signal,
      }
    );

    const data = await response.json().catch(() => ({}));
    if (!response.ok) return "";
    return extractGroqText(data);
  } finally {
    timeout.clear();
  }
};

export const generateAiText = async (
  prompt: string,
  keys: WritingAssistKeys
): Promise<string> => {
  const geminiKey = cleanKey(keys.gemini);
  const groqKey = cleanKey(keys.groq);

  if (!geminiKey && !groqKey) {
    throw new Error("AI is not configured.");
  }

  if (geminiKey) {
    for (const model of GEMINI_MODELS) {
      try {
        const first = await callGemini(geminiKey, model, prompt, true);
        if (first.ok) return first.text;

        if (first.retryWithoutThinking) {
          const retry = await callGemini(geminiKey, model, prompt, false);
          if (retry.ok) return retry.text;
        }
      } catch {
        // Try the next Gemini model, then Groq.
      }
    }
  }

  if (groqKey) {
    for (const model of GROQ_MODELS) {
      try {
        const text = await callGroq(groqKey, model, prompt);
        if (text) return text;
      } catch {
        // Try the next Groq model.
      }
    }
  }

  throw new Error("AI is unavailable right now.");
};

export const runWritingAssist = async (
  request: WritingAssistRequest,
  keys: WritingAssistKeys
): Promise<{ text: string }> => {
  const text = await generateAiText(buildPrompt(request), keys);
  return { text };
};

export const handleWritingAssistPayload = async (
  raw: unknown,
  keys: WritingAssistKeys
): Promise<{ status: number; body: { text?: string; error?: string } }> => {
  const parsed = parseWritingAssistBody(raw);
  if ("error" in parsed) {
    return { status: 400, body: { error: parsed.error } };
  }

  try {
    const result = await runWritingAssist(parsed, keys);
    return { status: 200, body: { text: result.text } };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Writing assist failed.";
    const status = message === "AI is not configured." ? 503 : 502;
    return { status, body: { error: message } };
  }
};
