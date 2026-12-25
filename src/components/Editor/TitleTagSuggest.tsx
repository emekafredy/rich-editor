import { Sparkles } from "lucide-react";
import { FC } from "react";

import { NoteMetaSuggestion } from "../../ai/note-assist";
import { Button } from "../Forms";

type TitleTagSuggestProps = {
  loading: boolean;
  error: string;
  suggestion: NoteMetaSuggestion | null;
  untitled: boolean;
  disabled: boolean;
  onSuggest: () => void;
  onAcceptTitle: () => void;
  onAcceptTags: () => void;
  onAcceptAll: () => void;
  onDiscard: () => void;
};

export const TitleTagSuggest: FC<TitleTagSuggestProps> = ({
  loading,
  error,
  suggestion,
  untitled,
  disabled,
  onSuggest,
  onAcceptTitle,
  onAcceptTags,
  onAcceptAll,
  onDiscard,
}) => {
  return (
    <div className="mt-4">
      <button
        type="button"
        onClick={onSuggest}
        disabled={disabled || loading}
        className="inline-flex items-center gap-2 text-sm font-medium text-purple-600 hover:text-purple-700 disabled:opacity-60 dark:text-purple-400 dark:hover:text-purple-300"
      >
        <Sparkles size={16} />
        {loading ? "Suggesting..." : "Suggest title and tags"}
      </button>

      {untitled && !suggestion && !loading && (
        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
          This note is untitled. AI can suggest a title and tags from the
          content.
        </p>
      )}

      {error && (
        <p className="mt-2 text-sm text-red-600 dark:text-red-300">{error}</p>
      )}

      {suggestion && (
        <div className="mt-3 rounded-lg border border-purple-100 bg-purple-50/70 p-4 dark:border-purple-900 dark:bg-gray-900/60">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Suggested title
          </p>
          <p className="mt-1 font-semibold text-gray-800 dark:text-gray-100">
            {suggestion.title}
          </p>
          <p className="mt-3 text-sm text-gray-500 dark:text-gray-400">
            Suggested tags
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {suggestion.tags.length ? (
              suggestion.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-purple-100 px-2.5 py-1 text-xs font-medium text-purple-800 dark:bg-purple-900 dark:text-purple-100"
                >
                  {tag}
                </span>
              ))
            ) : (
              <span className="text-sm text-gray-500 dark:text-gray-400">
                No tags suggested
              </span>
            )}
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Button
              content="Use title"
              size="small"
              btnClass="secondary"
              handleClick={onAcceptTitle}
            />
            <Button
              content="Add tags"
              size="small"
              btnClass="secondary"
              handleClick={onAcceptTags}
            />
            <Button
              content="Use both"
              size="small"
              btnClass="primary"
              handleClick={onAcceptAll}
            />
            <button
              type="button"
              onClick={onDiscard}
              className="text-sm text-gray-500 hover:text-purple-600 dark:text-gray-400 dark:hover:text-purple-300"
            >
              Discard
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
