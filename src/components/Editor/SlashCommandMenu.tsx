import { ChevronRight } from "lucide-react";
import { FC, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

import {
  isSlashGroup,
  SlashCommand,
  SlashMenuItem,
} from "./slashCommands";

type SlashCommandMenuProps = {
  items: SlashMenuItem[];
  activeIndex: number;
  submenuId: string | null;
  subActiveIndex: number;
  position: { top: number; left: number };
  onHover: (index: number) => void;
  onOpenSubmenu: (index: number) => void;
  onHoverSub: (index: number) => void;
  onSelect: (command: SlashCommand) => void;
};

export const SlashCommandMenu: FC<SlashCommandMenuProps> = ({
  items,
  activeIndex,
  submenuId,
  subActiveIndex,
  position,
  onHover,
  onOpenSubmenu,
  onHoverSub,
  onSelect,
}) => {
  const activeRef = useRef<HTMLButtonElement | null>(null);
  const subActiveRef = useRef<HTMLButtonElement | null>(null);
  const itemRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const rootRef = useRef<HTMLDivElement | null>(null);
  const submenuRef = useRef<HTMLDivElement | null>(null);
  const [submenuStyle, setSubmenuStyle] = useState({ top: 0, left: 0 });

  const activeItem = items[activeIndex];
  const openGroup =
    submenuId && activeItem && isSlashGroup(activeItem) && activeItem.id === submenuId
      ? activeItem
      : items.find((item) => isSlashGroup(item) && item.id === submenuId);

  useEffect(() => {
    activeRef.current?.scrollIntoView({ block: "nearest" });
  }, [activeIndex]);

  useEffect(() => {
    subActiveRef.current?.scrollIntoView({ block: "nearest" });
  }, [subActiveIndex, submenuId]);

  useLayoutEffect(() => {
    if (!openGroup || !isSlashGroup(openGroup)) return;

    const root = rootRef.current;
    const item = itemRefs.current[openGroup.id];
    if (!root || !item) return;

    const rootRect = root.getBoundingClientRect();
    const itemRect = item.getBoundingClientRect();
    const submenuWidth = 208;
    const submenuHeight = submenuRef.current?.offsetHeight || 240;
    const spaceRight = window.innerWidth - rootRect.right;
    const openLeft = spaceRight < submenuWidth + 12;
    const preferredTop = itemRect.top - rootRect.top;
    const maxTop = window.innerHeight - 8 - submenuHeight - rootRect.top;
    const minTop = 8 - rootRect.top;

    setSubmenuStyle({
      top: Math.max(minTop, Math.min(preferredTop, maxTop)),
      left: openLeft ? -submenuWidth - 4 : rootRect.width + 4,
    });
  }, [openGroup, activeIndex, items, position.top, position.left, submenuId]);

  return createPortal(
    <div
      ref={rootRef}
      className="slash-command-root"
      style={{ top: position.top, left: position.left }}
    >
      <div
        className="slash-command-menu"
        role="listbox"
        aria-label="Toolbar commands"
      >
        <p className="slash-command-hint">Toolbar commands</p>
        {items.length === 0 ? (
          <p className="slash-command-empty">No matching tools</p>
        ) : (
          items.map((item, index) => {
            const grouped = isSlashGroup(item);
            return (
              <button
                key={item.id}
                ref={(node) => {
                  itemRefs.current[item.id] = node;
                  if (index === activeIndex) activeRef.current = node;
                }}
                type="button"
                role="option"
                aria-selected={index === activeIndex}
                aria-haspopup={grouped ? "menu" : undefined}
                aria-expanded={grouped ? submenuId === item.id : undefined}
                className={`slash-command-item ${
                  index === activeIndex ? "is-active" : ""
                }`}
                onMouseEnter={() => {
                  onHover(index);
                  if (grouped) onOpenSubmenu(index);
                }}
                onMouseDown={(event) => {
                  event.preventDefault();
                  if (grouped) {
                    onOpenSubmenu(index);
                    return;
                  }
                  onSelect(item);
                }}
              >
                <span>{item.label}</span>
                {grouped ? (
                  <ChevronRight size={16} className="slash-command-chevron" />
                ) : null}
              </button>
            );
          })
        )}
      </div>

      {openGroup && isSlashGroup(openGroup) && (
        <div
          ref={submenuRef}
          className="slash-command-submenu"
          style={{ top: submenuStyle.top, left: submenuStyle.left }}
          role="menu"
          aria-label={openGroup.label}
        >
          {openGroup.children.map((command, index) => (
            <button
              key={command.id}
              ref={index === subActiveIndex ? subActiveRef : null}
              type="button"
              role="menuitem"
              className={`slash-command-item ${
                index === subActiveIndex ? "is-active" : ""
              }`}
              onMouseEnter={() => onHoverSub(index)}
              onMouseDown={(event) => {
                event.preventDefault();
                onSelect(command);
              }}
            >
              <span>{command.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>,
    document.body
  );
};
