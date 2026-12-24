export const toolbarOptions = [
  [{ header: [1, 2, 3, 4, 5, 6, false] }, { font: [] }],
  ["bold", "italic", "underline", "strike"],
  [{ color: [] }, { background: [] }],
  [{ align: [] }],
  [{ list: "bullet" }, { list: "ordered" }, { list: "check" }],
  [{ indent: "-1" }, { indent: "+1" }],
  ["link", "image", "video"],
  ["blockquote", "code-block"],
  ["clean"],
];

export const formats = [
  "link",
  "bold",
  "font",
  "list",
  "image",
  "video",
  "align",
  "color",
  "header",
  "italic",
  "indent",
  "tiktok",
  "strike",
  "twitter",
  "facebook",
  "underline",
  "instagram",
  "code-block",
  "background",
  "blockquote",
  "table",
  "linkPreview",
  "width",
  "alt",
];

type QuillLike = {
  deleteText: (index: number, length: number, source?: string) => void;
  formatLine: (
    index: number,
    length: number,
    format: string,
    value: unknown,
    source?: string
  ) => void;
  insertText: (index: number, text: string, source?: string) => void;
};

export const markdownKeyboardBindings = {
  markdownHeader: {
    key: " ",
    collapsed: true,
    prefix: /^(#{1,6})$/,
    handler(
      this: { quill: QuillLike },
      range: { index: number },
      context: { prefix: string }
    ) {
      const level = context.prefix.length;
      this.quill.deleteText(range.index - level, level, "user");
      this.quill.formatLine(range.index - level, 1, "header", level, "user");
    },
  },
  markdownBullet: {
    key: " ",
    collapsed: true,
    prefix: /^[-*]$/,
    handler(this: { quill: QuillLike }, range: { index: number }) {
      this.quill.deleteText(range.index - 1, 1, "user");
      this.quill.formatLine(range.index - 1, 1, "list", "bullet", "user");
    },
  },
  markdownOrdered: {
    key: " ",
    collapsed: true,
    prefix: /^1\.$/,
    handler(this: { quill: QuillLike }, range: { index: number }) {
      this.quill.deleteText(range.index - 2, 2, "user");
      this.quill.formatLine(range.index - 2, 1, "list", "ordered", "user");
    },
  },
  markdownChecklist: {
    key: " ",
    collapsed: true,
    prefix: /^\[\]$|^\[ \]$/,
    handler(
      this: { quill: QuillLike },
      range: { index: number },
      context: { prefix: string }
    ) {
      this.quill.deleteText(range.index - context.prefix.length, context.prefix.length, "user");
      this.quill.formatLine(
        range.index - context.prefix.length,
        1,
        "list",
        "unchecked",
        "user"
      );
    },
  },
  markdownQuote: {
    key: " ",
    collapsed: true,
    prefix: /^>$/,
    handler(this: { quill: QuillLike }, range: { index: number }) {
      this.quill.deleteText(range.index - 1, 1, "user");
      this.quill.formatLine(range.index - 1, 1, "blockquote", true, "user");
    },
  },
};
