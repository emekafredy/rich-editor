import { FC } from "react";
import { createPortal } from "react-dom";

import { WritingAssistAction } from "../../ai/writing-assist";

const SELECTION_ASSIST_OPTIONS: Array<{
  id: WritingAssistAction;
  label: string;
}> = [
  { id: "continue", label: "Continue writing" },
  { id: "rewrite", label: "Rewrite" },
  { id: "shorten", label: "Shorten" },
  { id: "expand", label: "Expand" },
  { id: "grammar", label: "Fix grammar" },
  { id: "tone", label: "Change tone" },
];

type SelectionAssistMenuProps = {
  position: { top: number; left: number };
  onSelect: (action: WritingAssistAction) => void;
};

export const SelectionAssistMenu: FC<SelectionAssistMenuProps> = ({
  position,
  onSelect,
}) =>
  createPortal(
    <div
      className="selection-assist-menu"
      style={{ top: position.top, left: position.left }}
      role="menu"
      aria-label="Writing assistant"
    >
      <p className="slash-command-hint">Writing assistant</p>
      {SELECTION_ASSIST_OPTIONS.map((option) => (
        <button
          key={option.id}
          type="button"
          role="menuitem"
          className="slash-command-item"
          onMouseDown={(event) => {
            event.preventDefault();
            onSelect(option.id);
          }}
        >
          <span>{option.label}</span>
        </button>
      ))}
    </div>,
    document.body
  );
