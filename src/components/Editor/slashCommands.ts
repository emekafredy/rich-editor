export type SlashCommand = {
  id: string;
  label: string;
  group: string;
  keywords: string[];
};

export type SlashMenuGroup = {
  id: string;
  label: string;
  group: string;
  keywords: string[];
  children: SlashCommand[];
};

export type SlashMenuItem = SlashCommand | SlashMenuGroup;

export const slashCommands: SlashCommand[] = [
  { id: "paragraph", label: "Paragraph", group: "Text", keywords: ["text", "normal", "p"] },
  { id: "header-1", label: "Heading 1", group: "Text", keywords: ["h1", "title", "heading"] },
  { id: "header-2", label: "Heading 2", group: "Text", keywords: ["h2", "heading"] },
  { id: "header-3", label: "Heading 3", group: "Text", keywords: ["h3", "heading"] },
  { id: "header-4", label: "Heading 4", group: "Text", keywords: ["h4", "heading"] },
  { id: "header-5", label: "Heading 5", group: "Text", keywords: ["h5", "heading"] },
  { id: "header-6", label: "Heading 6", group: "Text", keywords: ["h6", "heading"] },
  { id: "font-sans", label: "Sans Serif", group: "Text", keywords: ["font", "sans"] },
  { id: "font-serif", label: "Serif", group: "Text", keywords: ["font", "serif"] },
  { id: "font-mono", label: "Monospace", group: "Text", keywords: ["font", "mono", "code"] },
  { id: "bold", label: "Bold", group: "Format", keywords: ["strong"] },
  { id: "italic", label: "Italic", group: "Format", keywords: ["em"] },
  { id: "underline", label: "Underline", group: "Format", keywords: [] },
  { id: "strike", label: "Strikethrough", group: "Format", keywords: ["strike"] },
  { id: "color-default", label: "Default", group: "Format", keywords: ["color", "text color"] },
  { id: "color-purple", label: "Purple", group: "Format", keywords: ["color", "text color"] },
  { id: "color-red", label: "Red", group: "Format", keywords: ["color", "text color"] },
  { id: "color-blue", label: "Blue", group: "Format", keywords: ["color", "text color"] },
  { id: "background-yellow", label: "Yellow", group: "Format", keywords: ["background", "highlight"] },
  { id: "background-clear", label: "None", group: "Format", keywords: ["background", "highlight"] },
  { id: "align-left", label: "Left", group: "Paragraph", keywords: ["align"] },
  { id: "align-center", label: "Center", group: "Paragraph", keywords: ["align"] },
  { id: "align-right", label: "Right", group: "Paragraph", keywords: ["align"] },
  { id: "align-justify", label: "Justify", group: "Paragraph", keywords: ["align"] },
  { id: "list-bullet", label: "Bullet list", group: "Lists", keywords: ["ul", "unordered", "list"] },
  { id: "list-ordered", label: "Numbered list", group: "Lists", keywords: ["ol", "ordered", "list"] },
  { id: "list-check", label: "Checklist", group: "Lists", keywords: ["todo", "task", "check", "list"] },
  { id: "indent-decrease", label: "Decrease indent", group: "Lists", keywords: ["outdent", "indent"] },
  { id: "indent-increase", label: "Increase indent", group: "Lists", keywords: ["indent"] },
  { id: "link", label: "Link", group: "Insert", keywords: ["url", "href"] },
  { id: "image", label: "Image", group: "Insert", keywords: ["picture", "photo"] },
  { id: "video", label: "Video", group: "Insert", keywords: ["youtube", "vimeo"] },
  { id: "table", label: "Table", group: "Insert", keywords: ["grid"] },
  { id: "social", label: "Social embed", group: "Insert", keywords: ["twitter", "facebook", "instagram", "tiktok"] },
  { id: "link-preview", label: "Link preview", group: "Insert", keywords: ["preview", "card"] },
  { id: "blockquote", label: "Quote", group: "Insert", keywords: ["blockquote"] },
  { id: "code-block", label: "Code block", group: "Insert", keywords: ["code"] },
  { id: "clean", label: "Clear formatting", group: "Format", keywords: ["clean", "remove", "format"] },
  { id: "find", label: "Find and replace", group: "Tools", keywords: ["search", "adjust"] },
  { id: "undo", label: "Undo", group: "Tools", keywords: [] },
  { id: "redo", label: "Redo", group: "Tools", keywords: [] },
  { id: "assist-continue", label: "Continue writing", group: "Assist", keywords: ["ai", "continue", "assist"] },
  { id: "assist-rewrite", label: "Rewrite", group: "Assist", keywords: ["ai", "rewrite", "assist"] },
  { id: "assist-shorten", label: "Shorten", group: "Assist", keywords: ["ai", "shorten", "assist"] },
  { id: "assist-expand", label: "Expand", group: "Assist", keywords: ["ai", "expand", "assist"] },
  { id: "assist-grammar", label: "Fix grammar", group: "Assist", keywords: ["ai", "grammar", "spelling", "assist"] },
  { id: "assist-tone", label: "Change tone", group: "Assist", keywords: ["ai", "tone", "assist"] },
];

const commandById = Object.fromEntries(
  slashCommands.map((command) => [command.id, command])
) as Record<string, SlashCommand>;

const commands = (...ids: string[]) => ids.map((id) => commandById[id]);

export const slashMenuItems: SlashMenuItem[] = [
  commandById.paragraph,
  {
    id: "heading",
    label: "Heading",
    group: "Text",
    keywords: ["h1", "h2", "h3", "h4", "h5", "h6", "title", "header"],
    children: commands(
      "header-1",
      "header-2",
      "header-3",
      "header-4",
      "header-5",
      "header-6"
    ),
  },
  {
    id: "font",
    label: "Font",
    group: "Text",
    keywords: ["sans", "serif", "mono", "monospace"],
    children: commands("font-sans", "font-serif", "font-mono"),
  },
  {
    id: "format",
    label: "Format",
    group: "Format",
    keywords: ["bold", "italic", "underline", "strikethrough", "clean"],
    children: commands("bold", "italic", "underline", "strike", "clean"),
  },
  {
    id: "text-color",
    label: "Text color",
    group: "Format",
    keywords: ["color", "purple", "red", "blue"],
    children: commands(
      "color-default",
      "color-purple",
      "color-red",
      "color-blue"
    ),
  },
  {
    id: "highlight",
    label: "Highlight",
    group: "Format",
    keywords: ["background", "yellow"],
    children: commands("background-yellow", "background-clear"),
  },
  {
    id: "align",
    label: "Align",
    group: "Paragraph",
    keywords: ["left", "center", "right", "justify"],
    children: commands(
      "align-left",
      "align-center",
      "align-right",
      "align-justify"
    ),
  },
  {
    id: "lists",
    label: "Lists",
    group: "Lists",
    keywords: ["bullet", "numbered", "checklist", "todo"],
    children: commands("list-bullet", "list-ordered", "list-check"),
  },
  {
    id: "indent",
    label: "Indent",
    group: "Lists",
    keywords: ["outdent", "increase", "decrease"],
    children: commands("indent-decrease", "indent-increase"),
  },
  {
    id: "media",
    label: "Media",
    group: "Insert",
    keywords: ["link", "image", "video", "social", "preview", "embed"],
    children: commands("link", "image", "video", "social", "link-preview"),
  },
  {
    id: "blocks",
    label: "Blocks",
    group: "Insert",
    keywords: ["table", "quote", "code", "blockquote"],
    children: commands("table", "blockquote", "code-block"),
  },
  {
    id: "adjust",
    label: "Adjust",
    group: "Tools",
    keywords: ["undo", "redo", "find", "replace", "search"],
    children: commands("undo", "redo", "find"),
  },
  {
    id: "writing-assistant",
    label: "Writing assistant",
    group: "Assist",
    keywords: ["ai", "assist", "rewrite", "continue", "grammar", "tone"],
    children: commands(
      "assist-continue",
      "assist-rewrite",
      "assist-shorten",
      "assist-expand",
      "assist-grammar",
      "assist-tone"
    ),
  },
];

export const isSlashGroup = (item: SlashMenuItem): item is SlashMenuGroup =>
  "children" in item && Array.isArray(item.children);

const matchesQuery = (
  item: { label: string; group: string; id: string; keywords: string[] },
  needle: string
) =>
  [item.label, item.group, item.id, ...item.keywords]
    .join(" ")
    .toLowerCase()
    .includes(needle);

export const getSlashMenuItems = (query: string): SlashMenuItem[] => {
  const needle = query.trim().toLowerCase();
  if (!needle) return slashMenuItems;

  return slashCommands.filter((command) => matchesQuery(command, needle));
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
