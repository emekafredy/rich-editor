import { FC, useEffect, useRef } from "react";

import { SlashCommand } from "./slashCommands";

type SlashCommandMenuProps = {
  commands: SlashCommand[];
  activeIndex: number;
  position: { top: number; left: number };
  onHover: (index: number) => void;
  onSelect: (command: SlashCommand) => void;
};

export const SlashCommandMenu: FC<SlashCommandMenuProps> = ({
  commands,
  activeIndex,
  position,
  onHover,
  onSelect,
}) => {
  const activeRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    activeRef.current?.scrollIntoView({ block: "nearest" });
  }, [activeIndex]);

  return (
    <div
      className="slash-command-menu"
      style={{ top: position.top, left: position.left }}
      role="listbox"
      aria-label="Toolbar commands"
    >
      <p className="slash-command-hint">Toolbar commands</p>
      {commands.length === 0 ? (
        <p className="slash-command-empty">No matching tools</p>
      ) : (
        commands.map((command, index) => (
          <button
            key={command.id}
            ref={index === activeIndex ? activeRef : null}
            type="button"
            role="option"
            aria-selected={index === activeIndex}
            className={`slash-command-item ${
              index === activeIndex ? "is-active" : ""
            }`}
            onMouseEnter={() => onHover(index)}
            onMouseDown={(event) => {
              event.preventDefault();
              onSelect(command);
            }}
          >
            <span>{command.label}</span>
            <span className="slash-command-group">{command.group}</span>
          </button>
        ))
      )}
    </div>
  );
};
