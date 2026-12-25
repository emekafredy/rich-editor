import { ListChecks, Sparkles, X } from "lucide-react";
import { FC, KeyboardEvent } from "react";

import {
  ASK_NOTE_PROMPTS,
  NoteAssistAction,
  NoteSummary,
} from "../../ai/note-assist";
import { Button } from "../Forms";

type NoteAiPanelProps = {
  loading: boolean;
  activeAction: NoteAssistAction | null;
  error: string;
  summary: NoteSummary | null;
  actions: string[] | null;
  question: string;
  answer: string;
  canAddActions: boolean;
  onSummarize: () => void;
  onExtractActions: () => void;
  onAddActions: () => void;
  onQuestionChange: (value: string) => void;
  onAsk: (question?: string) => void;
  onClose: () => void;
};

export const NoteAiPanel: FC<NoteAiPanelProps> = ({
  loading,
  activeAction,
  error,
  summary,
  actions,
  question,
  answer,
  canAddActions,
  onSummarize,
  onExtractActions,
  onAddActions,
  onQuestionChange,
  onAsk,
  onClose,
}) => {
  const hasResult = Boolean(summary || actions || answer);

  const handleQuestionKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
      onAsk();
    }
  };

  return (
    <div className="mb-8 rounded-xl border border-purple-100 bg-purple-50/70 p-5 dark:border-purple-900 dark:bg-gray-900/60">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-purple-700 dark:text-purple-300">
          <Sparkles size={18} />
          <h2 className="text-lg font-semibold">Note AI</h2>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            content={
              loading && activeAction === "summarize"
                ? "Summarizing..."
                : "Summarize"
            }
            size="small"
            btnClass="primary"
            handleClick={onSummarize}
            disabled={loading}
          />
          <Button
            content={
              loading && activeAction === "extract-actions"
                ? "Extracting..."
                : "Extract actions"
            }
            size="small"
            btnClass="secondary"
            handleClick={onExtractActions}
            disabled={loading}
          />
        </div>
      </div>

      <div className="mb-4">
        <label
          htmlFor="ask-this-note"
          className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300"
        >
          Ask this note
        </label>
        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            id="ask-this-note"
            type="text"
            value={question}
            onChange={(event) => onQuestionChange(event.target.value)}
            onKeyDown={handleQuestionKeyDown}
            placeholder="What did I decide?"
            disabled={loading}
            className="min-w-0 flex-1 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-purple-500 dark:border-gray-600 dark:bg-gray-900 dark:text-white"
          />
          <button
            type="button"
            onClick={() => onAsk()}
            disabled={loading}
            className="rounded bg-primary px-4 py-2 text-sm text-white hover:bg-opacity-90 disabled:opacity-60"
          >
            {loading && activeAction === "ask" ? "Asking..." : "Ask"}
          </button>
        </div>
        <div className="mt-2 flex flex-wrap gap-2">
          {ASK_NOTE_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => onAsk(prompt)}
              disabled={loading}
              className="rounded-full border border-purple-200 px-2.5 py-1 text-xs text-purple-700 hover:bg-purple-100 disabled:opacity-60 dark:border-purple-800 dark:text-purple-300 dark:hover:bg-purple-950"
            >
              {prompt}
            </button>
          ))}
        </div>
      </div>

      {loading && (
        <p className="text-sm text-gray-600 dark:text-gray-300">
          Working on this note...
        </p>
      )}

      {error && (
        <p className="text-sm text-red-600 dark:text-red-300">{error}</p>
      )}

      {summary && (
        <div className="space-y-3">
          <p className="leading-relaxed text-gray-800 dark:text-gray-100">
            {summary.summary}
          </p>
          {summary.keyPoints.length > 0 && (
            <ul className="list-disc space-y-1 pl-5 text-gray-700 dark:text-gray-300">
              {summary.keyPoints.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          )}
        </div>
      )}

      {actions && (
        <div>
          {actions.length === 0 ? (
            <p className="text-sm text-gray-600 dark:text-gray-300">
              No action items were found in this note.
            </p>
          ) : (
            <>
              <ul className="mb-4 space-y-2">
                {actions.map((action) => (
                  <li
                    key={action}
                    className="flex items-start gap-2 text-gray-800 dark:text-gray-100"
                  >
                    <ListChecks
                      size={16}
                      className="mt-1 shrink-0 text-purple-600 dark:text-purple-400"
                    />
                    <span>{action}</span>
                  </li>
                ))}
              </ul>
              {canAddActions && (
                <Button
                  content="Add checklist to note"
                  size="small"
                  btnClass="primary"
                  handleClick={onAddActions}
                  disabled={loading}
                />
              )}
            </>
          )}
        </div>
      )}

      {answer && (
        <p className="leading-relaxed text-gray-800 dark:text-gray-100">
          {answer}
        </p>
      )}

      {hasResult && !loading && (
        <button
          type="button"
          onClick={onClose}
          className="mt-4 inline-flex items-center gap-1 text-sm text-gray-500 hover:text-purple-600 dark:text-gray-400 dark:hover:text-purple-300"
        >
          <X size={14} />
          Clear
        </button>
      )}
    </div>
  );
};
