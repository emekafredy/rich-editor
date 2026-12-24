import { FC } from "react";

type FindReplaceBarProps = {
  query: string;
  replacement: string;
  matchLabel: string;
  onQueryChange: (value: string) => void;
  onReplacementChange: (value: string) => void;
  onFindNext: () => void;
  onFindPrevious: () => void;
  onReplace: () => void;
  onReplaceAll: () => void;
  onClose: () => void;
};

export const FindReplaceBar: FC<FindReplaceBarProps> = ({
  query,
  replacement,
  matchLabel,
  onQueryChange,
  onReplacementChange,
  onFindNext,
  onFindPrevious,
  onReplace,
  onReplaceAll,
  onClose,
}) => {
  return (
    <div className="flex flex-col gap-2 border-b border-gray-200 bg-gray-50 px-4 py-3 dark:border-gray-700 dark:bg-gray-900 sm:flex-row sm:items-center">
      <input
        value={query}
        onChange={(e) => onQueryChange(e.target.value)}
        placeholder="Find"
        className="rounded border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
      />
      <input
        value={replacement}
        onChange={(e) => onReplacementChange(e.target.value)}
        placeholder="Replace"
        className="rounded border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
      />
      <div className="flex flex-wrap gap-2">
        <button type="button" className="editor-tool-btn" onClick={onFindPrevious}>
          Prev
        </button>
        <button type="button" className="editor-tool-btn" onClick={onFindNext}>
          Next
        </button>
        <button type="button" className="editor-tool-btn" onClick={onReplace}>
          Replace
        </button>
        <button type="button" className="editor-tool-btn" onClick={onReplaceAll}>
          All
        </button>
        <button type="button" className="editor-tool-btn" onClick={onClose}>
          Close
        </button>
      </div>
      <span className="text-xs text-gray-500 dark:text-gray-400">{matchLabel}</span>
    </div>
  );
};
