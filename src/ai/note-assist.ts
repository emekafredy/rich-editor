export type NoteAssistAction =
  | "summarize"
  | "extract-actions"
  | "suggest-meta"
  | "ask";

export type NoteSummary = {
  summary: string;
  keyPoints: string[];
};

export type NoteMetaSuggestion = {
  title: string;
  tags: string[];
};

export const ASK_NOTE_PROMPTS = [
  "What did I decide?",
  "List the open questions.",
];

const requestNoteAssist = async (
  payload: { action: NoteAssistAction; text: string; question?: string },
  signal?: AbortSignal
) => {
  const timeout = new AbortController();
  const timer = window.setTimeout(() => timeout.abort(), 45000);
  const abortFromCaller = () => timeout.abort();
  signal?.addEventListener("abort", abortFromCaller);

  try {
    const response = await fetch("/api/note-assist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: timeout.signal,
    });

    const data = (await response.json().catch(() => ({}))) as {
      summary?: string;
      keyPoints?: string[];
      actions?: string[];
      title?: string;
      tags?: string[];
      answer?: string;
      error?: string;
    };

    if (!response.ok) {
      throw new Error(data.error || "Note AI failed.");
    }

    return data;
  } catch (error) {
    if (signal?.aborted) {
      throw error;
    }
    if (timeout.signal.aborted) {
      throw new Error("Note AI timed out. Try again.");
    }
    throw error;
  } finally {
    window.clearTimeout(timer);
    signal?.removeEventListener("abort", abortFromCaller);
  }
};

export const summarizeNote = async (text: string, signal?: AbortSignal) => {
  const data = await requestNoteAssist({ action: "summarize", text }, signal);
  if (!data.summary) {
    throw new Error(data.error || "Could not summarize this note.");
  }

  return {
    summary: data.summary,
    keyPoints: data.keyPoints || [],
  };
};

export const extractNoteActions = async (
  text: string,
  signal?: AbortSignal
) => {
  const data = await requestNoteAssist(
    { action: "extract-actions", text },
    signal
  );
  return data.actions || [];
};

export const suggestNoteMeta = async (text: string, signal?: AbortSignal) => {
  const data = await requestNoteAssist(
    { action: "suggest-meta", text },
    signal
  );
  if (!data.title) {
    throw new Error(data.error || "Could not suggest a title and tags.");
  }

  return {
    title: data.title,
    tags: data.tags || [],
  };
};

export const askThisNote = async (
  text: string,
  question: string,
  signal?: AbortSignal
) => {
  const data = await requestNoteAssist(
    { action: "ask", text, question },
    signal
  );
  if (!data.answer) {
    throw new Error(data.error || "Could not answer that question.");
  }

  return data.answer;
};

export const escapeHtml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

export const actionsToChecklistHtml = (actions: string[]) => {
  const items = actions
    .map(
      (action) =>
        `<li data-checked="false">${escapeHtml(action)}</li>`
    )
    .join("");

  return `<h3>Actions</h3><ul data-checked="false">${items}</ul>`;
};
