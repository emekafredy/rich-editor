import { X } from "lucide-react";
import { FC } from "react";

import {
  WRITING_ASSIST_ACTIONS,
  WRITING_ASSIST_TONES,
  WritingAssistAction,
  WritingAssistTone,
} from "../../ai/writing-assist";
import { Button } from "../Forms";

type WritingAssistModalProps = {
  open: boolean;
  action: WritingAssistAction;
  tone: WritingAssistTone;
  scopeLabel: string;
  original: string;
  result: string;
  loading: boolean;
  error: string;
  onActionChange: (action: WritingAssistAction) => void;
  onToneChange: (tone: WritingAssistTone) => void;
  onGenerate: () => void;
  onAccept: () => void;
  onClose: () => void;
};

export const WritingAssistModal: FC<WritingAssistModalProps> = ({
  open,
  action,
  tone,
  scopeLabel,
  original,
  result,
  loading,
  error,
  onActionChange,
  onToneChange,
  onGenerate,
  onAccept,
  onClose,
}) => {
  if (!open) return null;

  return (
    <>
      <div
        className="modal"
        onClick={onClose}
        role="button"
        tabIndex={-1}
      >
        <div>
          <div
            className="modal-content"
            onClick={(event) => event.stopPropagation()}
            role="dialog"
            aria-labelledby="writing-assist-title"
          >
            <button
              type="button"
              className="modal-close"
              onClick={onClose}
              aria-label="Close"
            >
              <X size={18} />
            </button>

            <p
              id="writing-assist-title"
              className="font-bold text-md text-gray-900 dark:text-white"
            >
              Writing assist
            </p>
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
              {scopeLabel} Preview the result before adding it to the note.
            </p>

            <div className="mt-4 flex flex-wrap gap-2">
              {WRITING_ASSIST_ACTIONS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`editor-tool-btn ${
                    action === item.id
                      ? "border-purple-400 text-purple-600 dark:text-purple-400"
                      : ""
                  }`}
                  onClick={() => onActionChange(item.id)}
                  disabled={loading}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {action === "tone" && (
              <div className="mt-3 flex flex-wrap gap-2">
                {WRITING_ASSIST_TONES.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={`editor-tool-btn ${
                      tone === item.id
                        ? "border-purple-400 text-purple-600 dark:text-purple-400"
                        : ""
                    }`}
                    onClick={() => onToneChange(item.id)}
                    disabled={loading}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            )}

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div>
                <p className="mb-1 text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">
                  Original
                </p>
                <div className="max-h-48 overflow-y-auto rounded-md border border-gray-300 bg-gray-50 p-3 text-sm text-gray-700 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100">
                  {original || "No text selected."}
                </div>
              </div>
              <div>
                <p className="mb-1 text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">
                  Preview
                </p>
                <div className="max-h-48 overflow-y-auto rounded-md border border-gray-300 bg-white p-3 text-sm text-gray-800 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-100">
                  {loading
                    ? "Writing..."
                    : result || "Generate a preview to review the suggestion."}
                </div>
              </div>
            </div>

            {error && (
              <p className="mt-3 text-sm text-red-600 dark:text-red-300">{error}</p>
            )}

            <div className="mt-2">
              <Button
                content={result ? "Regenerate" : "Generate"}
                size="small"
                btnClass="primary"
                handleClick={onGenerate}
                disabled={loading || !original.trim()}
              />
              <Button
                content="Accept"
                size="small"
                btnClass="purple"
                handleClick={onAccept}
                disabled={loading || !result}
              />
              <Button
                content="Discard"
                size="small"
                btnClass="secondary"
                handleClick={onClose}
                bordered
              />
            </div>
          </div>
        </div>
      </div>
      <div className="modal-overlay" />
    </>
  );
};
