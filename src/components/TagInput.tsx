import { X } from "lucide-react";
import { KeyboardEvent, useState } from "react";

import { normalizeTags } from "../utils";

type TagInputProps = {
  tags: string[];
  onChange: (tags: string[]) => void;
  placeholder?: string;
};

export const TagInput = ({
  tags,
  onChange,
  placeholder = "Add a tag and press Enter",
}: TagInputProps) => {
  const [value, setValue] = useState("");

  const addTag = (raw: string) => {
    const next = normalizeTags([...tags, raw]);
    onChange(next);
    setValue("");
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter" || event.key === ",") {
      event.preventDefault();
      if (value.trim()) addTag(value);
      return;
    }

    if (event.key === "Backspace" && !value && tags.length) {
      onChange(tags.slice(0, -1));
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2 rounded-lg border border-gray-300 bg-white px-3 py-2 dark:border-gray-600 dark:bg-gray-900">
      {tags.map((tag) => (
        <span
          key={tag}
          className="inline-flex items-center gap-1 rounded-full bg-purple-100 px-2.5 py-1 text-xs font-medium text-purple-800 dark:bg-purple-900 dark:text-purple-100"
        >
          {tag}
          <button
            type="button"
            onClick={() => onChange(tags.filter((item) => item !== tag))}
            className="rounded-full p-0.5 hover:bg-purple-200 dark:hover:bg-purple-800"
            aria-label={`Remove ${tag}`}
          >
            <X size={12} />
          </button>
        </span>
      ))}
      <input
        type="text"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        onKeyDown={handleKeyDown}
        onBlur={() => {
          if (value.trim()) addTag(value);
        }}
        placeholder={tags.length ? "" : placeholder}
        className="min-w-[8rem] flex-1 bg-transparent text-sm text-gray-900 outline-none placeholder-gray-400 dark:text-white dark:placeholder-gray-500"
      />
    </div>
  );
};
