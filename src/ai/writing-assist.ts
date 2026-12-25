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

export const WRITING_ASSIST_ACTIONS: Array<{
  id: WritingAssistAction;
  label: string;
}> = [
  { id: "continue", label: "Continue" },
  { id: "rewrite", label: "Rewrite" },
  { id: "shorten", label: "Shorten" },
  { id: "expand", label: "Expand" },
  { id: "grammar", label: "Fix grammar" },
  { id: "tone", label: "Change tone" },
];

export const WRITING_ASSIST_TONES: Array<{
  id: WritingAssistTone;
  label: string;
}> = [
  { id: "professional", label: "Professional" },
  { id: "casual", label: "Casual" },
  { id: "friendly", label: "Friendly" },
  { id: "formal", label: "Formal" },
];

export const requestWritingAssist = async (
  payload: {
    action: WritingAssistAction;
    text: string;
    tone?: WritingAssistTone;
  },
  signal?: AbortSignal
) => {
  const timeout = new AbortController();
  const timer = window.setTimeout(() => timeout.abort(), 45000);
  const abortFromCaller = () => timeout.abort();
  signal?.addEventListener("abort", abortFromCaller);

  try {
    const response = await fetch("/api/writing-assist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: timeout.signal,
    });

    const data = (await response.json().catch(() => ({}))) as {
      text?: string;
      error?: string;
    };

    if (!response.ok || !data.text) {
      throw new Error(data.error || "Writing assist failed.");
    }

    return data.text;
  } catch (error) {
    if (signal?.aborted) {
      throw error;
    }
    if (timeout.signal.aborted) {
      throw new Error("Writing assist timed out. Try again.");
    }
    throw error;
  } finally {
    window.clearTimeout(timer);
    signal?.removeEventListener("abort", abortFromCaller);
  }
};
