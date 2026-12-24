export type SlashCommand = {
  id: string;
  label: string;
  group: string;
  keywords: string[];
};

export const slashCommands: SlashCommand[] = [
  { id: "paragraph", label: "Paragraph", group: "Text", keywords: ["text", "normal", "p"] },
  { id: "header-1", label: "Heading 1", group: "Text", keywords: ["h1", "title"] },
  { id: "header-2", label: "Heading 2", group: "Text", keywords: ["h2"] },
  { id: "header-3", label: "Heading 3", group: "Text", keywords: ["h3"] },
  { id: "header-4", label: "Heading 4", group: "Text", keywords: ["h4"] },
  { id: "header-5", label: "Heading 5", group: "Text", keywords: ["h5"] },
  { id: "header-6", label: "Heading 6", group: "Text", keywords: ["h6"] },
  { id: "font-sans", label: "Font: Sans Serif", group: "Text", keywords: ["font", "sans"] },
  { id: "font-serif", label: "Font: Serif", group: "Text", keywords: ["font", "serif"] },
  { id: "font-mono", label: "Font: Monospace", group: "Text", keywords: ["font", "mono", "code"] },
  { id: "bold", label: "Bold", group: "Format", keywords: ["strong"] },
  { id: "italic", label: "Italic", group: "Format", keywords: ["em"] },
  { id: "underline", label: "Underline", group: "Format", keywords: [] },
  { id: "strike", label: "Strikethrough", group: "Format", keywords: ["strike"] },
  { id: "color-default", label: "Text color: Default", group: "Format", keywords: ["color"] },
  { id: "color-purple", label: "Text color: Purple", group: "Format", keywords: ["color"] },
  { id: "color-red", label: "Text color: Red", group: "Format", keywords: ["color"] },
  { id: "color-blue", label: "Text color: Blue", group: "Format", keywords: ["color"] },
  { id: "background-yellow", label: "Highlight: Yellow", group: "Format", keywords: ["background", "highlight"] },
  { id: "background-clear", label: "Highlight: None", group: "Format", keywords: ["background"] },
  { id: "align-left", label: "Align left", group: "Paragraph", keywords: ["align"] },
  { id: "align-center", label: "Align center", group: "Paragraph", keywords: ["align"] },
  { id: "align-right", label: "Align right", group: "Paragraph", keywords: ["align"] },
  { id: "align-justify", label: "Align justify", group: "Paragraph", keywords: ["align"] },
  { id: "list-bullet", label: "Bullet list", group: "Lists", keywords: ["ul", "unordered"] },
  { id: "list-ordered", label: "Numbered list", group: "Lists", keywords: ["ol", "ordered"] },
  { id: "list-check", label: "Checklist", group: "Lists", keywords: ["todo", "task", "check"] },
  { id: "indent-decrease", label: "Decrease indent", group: "Lists", keywords: ["outdent"] },
  { id: "indent-increase", label: "Increase indent", group: "Lists", keywords: ["indent"] },
  { id: "link", label: "Link", group: "Insert", keywords: ["url", "href"] },
  { id: "image", label: "Image", group: "Insert", keywords: ["picture", "photo"] },
  { id: "video", label: "Video", group: "Insert", keywords: ["youtube", "vimeo"] },
  { id: "table", label: "Table", group: "Insert", keywords: ["grid"] },
  { id: "social", label: "Social embed", group: "Insert", keywords: ["twitter", "facebook", "instagram", "tiktok"] },
  { id: "link-preview", label: "Link preview", group: "Insert", keywords: ["preview", "card"] },
  { id: "blockquote", label: "Quote", group: "Insert", keywords: ["blockquote"] },
  { id: "code-block", label: "Code block", group: "Insert", keywords: ["code"] },
  { id: "clean", label: "Clear formatting", group: "Tools", keywords: ["clean", "remove"] },
  { id: "find", label: "Find and replace", group: "Tools", keywords: ["search"] },
  { id: "undo", label: "Undo", group: "Tools", keywords: [] },
  { id: "redo", label: "Redo", group: "Tools", keywords: [] },
];

export const filterSlashCommands = (query: string): SlashCommand[] => {
  const needle = query.trim().toLowerCase();
  if (!needle) return slashCommands;

  return slashCommands.filter((command) => {
    const haystack = [command.label, command.group, command.id, ...command.keywords]
      .join(" ")
      .toLowerCase();
    return haystack.includes(needle);
  });
};

export const getSlashMatch = (
  textBeforeCursor: string
): { indexOffset: number; query: string } | null => {
  const match = textBeforeCursor.match(/(?:^|[\s\n])\/([^\s]*)$/);
  if (!match) return null;

  return {
    indexOffset: match[0].startsWith("/") ? 0 : 1,
    query: match[1] || "",
  };
};
