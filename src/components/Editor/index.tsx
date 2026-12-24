import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import ReactQuill, { Quill } from "react-quill";

import { EditorToolsBar } from "./EditorToolsBar";
import { EmbedOptionsMenu } from "./EmbedOptionsMenu";
import { FindReplaceBar } from "./FindReplaceBar";
import { SlashCommandMenu } from "./SlashCommandMenu";
import {
  filterSlashCommands,
  getSlashMatch,
  SlashCommand,
} from "./slashCommands";
import {
  EMBED_BLOCK_SELECTOR,
  hydrateEmbedRemoveButtons,
} from "./embedRemove";
import { hydrateSocialEmbeds } from "./hydrateSocialEmbeds";
import { ImageUploadModal } from "./ImageUploadModal";
import { LinkPreviewModal } from "./LinkPreviewModal";
import {
  fetchLinkPreview,
  insertLinkPreview,
} from "./Blots/LinkPreviewBlot";
import { insertTable } from "./Blots/TableBlot";
import { registerEditorBlots } from "./registerBlots";
import { SocialMediaEmbedModal } from "./SocialMediaEmbedModal";
import { VideoEmbedModal } from "./VideoEmbedModal";

import { useImageEmbed } from "../../hooks/use-image-embed.hook";
import { usePostEmbed } from "../../hooks/use-post-embed.hook";
import { useVideoEmbed } from "../../hooks/use-video-embed.hook";

import "react-quill/dist/quill.snow.css";
import {
  formats,
  markdownKeyboardBindings,
  toolbarOptions,
} from "../../editor-tools";
import { RichTextEditorType } from "../../types/editor";
import {
  getCharactersCount,
  getReadingTimeMinutes,
  getWordsCount,
  isValidImageUrl,
} from "../../utils";

registerEditorBlots();

const TEXT_LIMIT = 1000;

type EditorInstance = {
  getText: (index?: number, length?: number) => string;
  getContents: () => unknown;
  setContents: (delta: unknown, source?: string) => void;
  getSelection: (focus?: boolean) => { index: number; length: number } | null;
  setSelection: (index: number, length: number) => void;
  deleteText: (index: number, length: number, source?: string) => void;
  insertText: (index: number, text: string, source?: string) => void;
  format: (name: string, value: unknown, source?: string) => void;
  formatLine: (
    index: number,
    length: number,
    name: string,
    value: unknown,
    source?: string
  ) => void;
  formatText: (
    index: number,
    length: number,
    format: string,
    value: unknown
  ) => void;
  getFormat: (index?: number, length?: number) => Record<string, unknown>;
  getBounds: (
    index: number,
    length?: number
  ) => { top: number; bottom: number; left: number; height: number; width: number };
  getLength: () => number;
  removeFormat: (index: number, length: number, source?: string) => void;
  history: { undo: () => void; redo: () => void };
  root: HTMLElement;
  getIndex: (blot: unknown) => number;
  theme?: { tooltip?: { edit: (mode?: string, preview?: string) => void } };
  on: (event: string, handler: () => void) => void;
  off: (event: string, handler: () => void) => void;
  selection: {
    update: (source?: string) => void;
  };
};

type TableCaret = {
  tableIndex: number;
  cellIndex: number;
  offset: number;
};

const getEditorHtml = (editor: EditorInstance) => editor.root.innerHTML;

const saveTableCaret = (root: HTMLElement): TableCaret | null => {
  const selection = window.getSelection();
  if (!selection || !selection.anchorNode) return null;

  const anchor =
    selection.anchorNode instanceof Element
      ? selection.anchorNode
      : selection.anchorNode.parentElement;
  const cell = anchor?.closest("th, td");
  const tableEmbed = cell?.closest(".ql-table-embed");
  if (!cell || !tableEmbed || !root.contains(cell)) return null;

  const tables = Array.from(root.querySelectorAll(".ql-table-embed"));
  const cells = Array.from(tableEmbed.querySelectorAll("th, td"));

  return {
    tableIndex: tables.indexOf(tableEmbed),
    cellIndex: cells.indexOf(cell),
    offset: selection.anchorOffset,
  };
};

const restoreTableCaret = (root: HTMLElement, caret: TableCaret | null) => {
  if (!caret) return;

  const tableEmbed = root.querySelectorAll(".ql-table-embed")[caret.tableIndex];
  const cell = tableEmbed?.querySelectorAll("th, td")[caret.cellIndex] as
    | HTMLElement
    | undefined;
  if (!cell) return;

  cell.focus();

  const selection = window.getSelection();
  if (!selection) return;

  const range = document.createRange();
  const textNode = Array.from(cell.childNodes).find(
    (node) => node.nodeType === Node.TEXT_NODE
  );

  if (textNode) {
    const maxOffset = textNode.textContent?.length || 0;
    range.setStart(textNode, Math.min(caret.offset, maxOffset));
    range.collapse(true);
  } else {
    range.selectNodeContents(cell);
    range.collapse(false);
  }

  selection.removeAllRanges();
  selection.addRange(range);
};

const RichTextEditor: React.FC<RichTextEditorType> = ({ value, onChange }) => {
  const quillRef = useRef<ReactQuill | null>(null);
  const editorShellRef = useRef<HTMLDivElement | null>(null);
  const lastValidDeltaRef = useRef<unknown>(null);
  const previousCountRef = useRef(0);
  const selectedImageRef = useRef<HTMLImageElement | null>(null);
  const [showEmbedMenu, setShowEmbedMenu] = useState<boolean>(false);
  const [wordCount, setWordCount] = useState(0);
  const [characterCount, setCharacterCount] = useState(0);
  const [findOpen, setFindOpen] = useState(false);
  const [findQuery, setFindQuery] = useState("");
  const [replaceValue, setReplaceValue] = useState("");
  const [matchIndex, setMatchIndex] = useState(0);
  const [matchCount, setMatchCount] = useState(0);
  const [selectedImage, setSelectedImage] = useState(false);
  const [dropActive, setDropActive] = useState(false);
  const [linkPreviewOpen, setLinkPreviewOpen] = useState(false);
  const [linkPreviewUrl, setLinkPreviewUrl] = useState("");
  const [linkPreviewError, setLinkPreviewError] = useState("");
  const [linkPreviewLoading, setLinkPreviewLoading] = useState(false);
  const tableEditingRef = useRef(false);
  const tableCaretRef = useRef<TableCaret | null>(null);
  const [quillValue, setQuillValue] = useState(value);
  const [slashOpen, setSlashOpen] = useState(false);
  const [slashQuery, setSlashQuery] = useState("");
  const [slashActive, setSlashActive] = useState(0);
  const [slashPosition, setSlashPosition] = useState({ top: 0, left: 0 });
  const slashOpenRef = useRef(false);
  const slashIndexRef = useRef(0);
  const slashQueryRef = useRef("");
  const slashActiveRef = useRef(0);
  const slashCommandsRef = useRef<SlashCommand[]>([]);
  const applySlashCommandRef = useRef<(command: SlashCommand) => void>(() => {});
  const slashTimerRef = useRef<number | null>(null);
  const updateSlashMenuRef = useRef<(editor: EditorInstance) => void>(() => {});
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  const {
    errors,
    setErrors,
    videoUrl,
    setVideoUrl,
    videoProviders,
    handleEmbedVideo,
    selectedProvider,
    setSelectedProvider,
    videoEmbedModalOpen,
    setVideoEmbedModalOpen,
  } = useVideoEmbed(quillRef);

  const {
    imageFile,
    imageUrl,
    imageCaption,
    imageError,
    onFileChange,
    setImageUrl,
    setImageCaption,
    handleEmbedImage,
    insertImageFile,
    imageUploadModalOpen,
    setImageUploadModalOpen,
    resetImageUpload,
  } = useImageEmbed(quillRef);

  const {
    postUrl,
    setPostUrl,
    handleEmbedPost,
    socialMediaProviders,
    selectedPostProvider,
    setSelectedPostProvider,
    socialMediaEmbedModalOpen,
    setSocialMediaEmbedModalOpen,
    errors: postErrors,
    setErrors: setPostErrors,
  } = usePostEmbed(quillRef);

  const modules = useMemo(
    () => ({
      history: { delay: 500, maxStack: 200, userOnly: true },
      keyboard: { bindings: markdownKeyboardBindings },
      toolbar: {
        container: toolbarOptions,
        handlers: {
          video: () => setVideoEmbedModalOpen(true),
          image: () => setImageUploadModalOpen(true),
        },
      },
    }),
    []
  );

  const limitReached = wordCount >= TEXT_LIMIT;
  const readingTime = getReadingTimeMinutes(wordCount);

  const getEditor = () =>
    quillRef.current?.getEditor() as EditorInstance | undefined;

  const closeSlashMenu = () => {
    slashOpenRef.current = false;
    setSlashOpen(false);
    setSlashQuery("");
    setSlashActive(0);
  };

  const updateSlashMenu = (editor: EditorInstance) => {
    if (slashTimerRef.current) {
      window.clearTimeout(slashTimerRef.current);
    }

    slashTimerRef.current = window.setTimeout(() => {
      slashTimerRef.current = null;

      if (tableEditingRef.current) {
        closeSlashMenu();
        return;
      }

      const selection =
        editor.getSelection() ||
        (document.activeElement === editor.root ? editor.getSelection(true) : null);
      if (!selection || selection.length) {
        closeSlashMenu();
        return;
      }

      const textBefore = editor.getText(0, selection.index);
      const match = getSlashMatch(textBefore);
      if (!match) {
        closeSlashMenu();
        return;
      }

      const nextIndex = selection.index - match.query.length - 1;
      const commands = filterSlashCommands(match.query);
      const bounds = editor.getBounds(nextIndex);
      const container = editor.root.parentElement;
      const shell = editorShellRef.current;
      const containerRect = container?.getBoundingClientRect();
      const shellRect = shell?.getBoundingClientRect();
      const queryChanged = slashQueryRef.current !== match.query;
      const wasOpen = slashOpenRef.current;

      slashOpenRef.current = true;
      slashIndexRef.current = nextIndex;
      slashQueryRef.current = match.query;
      slashCommandsRef.current = commands;
      if (queryChanged || !wasOpen) {
        slashActiveRef.current = 0;
        setSlashActive(0);
      }
      setSlashOpen(true);
      setSlashQuery(match.query);
      setSlashPosition({
        top:
          (containerRect && shellRect
            ? containerRect.top - shellRect.top
            : 0) + bounds.bottom + 8,
        left:
          (containerRect && shellRect
            ? containerRect.left - shellRect.left
            : 0) + bounds.left,
      });
    }, 0);
  };

  updateSlashMenuRef.current = updateSlashMenu;

  const applySlashCommand = (command: SlashCommand) => {
    const editor = getEditor();
    if (!editor) return;

    const start = slashIndexRef.current;
    const length = slashQueryRef.current.length + 1;
    editor.deleteText(start, length, "user");
    editor.setSelection(start, 0);

    switch (command.id) {
      case "paragraph":
        editor.formatLine(start, 1, "header", false, "user");
        editor.formatLine(start, 1, "list", false, "user");
        editor.formatLine(start, 1, "blockquote", false, "user");
        editor.formatLine(start, 1, "code-block", false, "user");
        break;
      case "header-1":
      case "header-2":
      case "header-3":
      case "header-4":
      case "header-5":
      case "header-6":
        editor.formatLine(
          start,
          1,
          "header",
          Number(command.id.replace("header-", "")),
          "user"
        );
        break;
      case "font-sans":
        editor.format("font", false, "user");
        break;
      case "font-serif":
        editor.format("font", "serif", "user");
        break;
      case "font-mono":
        editor.format("font", "monospace", "user");
        break;
      case "bold":
      case "italic":
      case "underline":
      case "strike":
        editor.format(command.id, true, "user");
        break;
      case "color-default":
        editor.format("color", false, "user");
        break;
      case "color-purple":
        editor.format("color", "#9333ea", "user");
        break;
      case "color-red":
        editor.format("color", "#dc2626", "user");
        break;
      case "color-blue":
        editor.format("color", "#2563eb", "user");
        break;
      case "background-yellow":
        editor.format("background", "#fef08a", "user");
        break;
      case "background-clear":
        editor.format("background", false, "user");
        break;
      case "align-left":
        editor.format("align", false, "user");
        break;
      case "align-center":
        editor.format("align", "center", "user");
        break;
      case "align-right":
        editor.format("align", "right", "user");
        break;
      case "align-justify":
        editor.format("align", "justify", "user");
        break;
      case "list-bullet":
        editor.format("list", "bullet", "user");
        break;
      case "list-ordered":
        editor.format("list", "ordered", "user");
        break;
      case "list-check":
        editor.format("list", "unchecked", "user");
        break;
      case "indent-decrease":
      case "indent-increase": {
        const current = Number(editor.getFormat().indent || 0);
        const next =
          command.id === "indent-increase"
            ? current + 1
            : Math.max(0, current - 1);
        editor.format("indent", next || false, "user");
        break;
      }
      case "link":
        editor.theme?.tooltip?.edit("link");
        break;
      case "image":
        setImageUploadModalOpen(true);
        break;
      case "video":
        setVideoEmbedModalOpen(true);
        break;
      case "table":
        insertTable(quillRef);
        break;
      case "social":
        setSocialMediaEmbedModalOpen(true);
        break;
      case "link-preview":
        setLinkPreviewOpen(true);
        break;
      case "blockquote":
        editor.format("blockquote", true, "user");
        break;
      case "code-block":
        editor.format("code-block", true, "user");
        break;
      case "clean":
        editor.removeFormat(start, 1, "user");
        editor.formatLine(start, 1, "header", false, "user");
        editor.formatLine(start, 1, "list", false, "user");
        editor.formatLine(start, 1, "blockquote", false, "user");
        editor.formatLine(start, 1, "code-block", false, "user");
        editor.formatLine(start, 1, "align", false, "user");
        break;
      case "find":
        setFindOpen(true);
        break;
      case "undo":
        editor.history.undo();
        break;
      case "redo":
        editor.history.redo();
        break;
      default:
        break;
    }

    closeSlashMenu();
    emitHtml();
  };

  applySlashCommandRef.current = applySlashCommand;

  const syncStats = (editor: EditorInstance) => {
    const text = editor.getText();
    const count = getWordsCount(text);
    previousCountRef.current = count;
    lastValidDeltaRef.current = editor.getContents();
    setWordCount(count);
    setCharacterCount(getCharactersCount(text));
    return count;
  };

  const emitHtml = () => {
    const quill = getEditor();
    if (!quill) return;
    onChange(getEditorHtml(quill));
  };

  const syncTableHtml = (editor: EditorInstance) => {
    const html = getEditorHtml(editor);
    setQuillValue(html);
    onChangeRef.current(html);
    return html;
  };

  useEffect(() => {
    if (!tableEditingRef.current) {
      setQuillValue(value);
    }
  }, [value]);

  useLayoutEffect(() => {
    const editor = getEditor();
    if (!editor || !tableEditingRef.current) return;
    restoreTableCaret(editor.root, tableCaretRef.current);
  }, [quillValue, value, wordCount, characterCount]);

  useEffect(() => {
    const editor = getEditor();
    if (!editor) return;

    syncStats(editor);
    hydrateSocialEmbeds(editor.root);
    hydrateEmbedRemoveButtons(editor.root);
  }, [value]);

  useEffect(() => {
    let cancelled = false;
    let detach: (() => void) | undefined;

    const attach = () => {
      const editor = getEditor();
      if (!editor) {
        if (!cancelled) requestAnimationFrame(attach);
        return;
      }

      const selection = editor.selection;
      const originalUpdate = selection.update.bind(selection);
      selection.update = (source?: string) => {
        if (tableEditingRef.current) return;
        originalUpdate(source);
      };

      const rememberCaret = () => {
        tableCaretRef.current = saveTableCaret(editor.root);
      };

      const onTableFocus = () => {
        tableEditingRef.current = true;
        rememberCaret();
      };
      const onTableChange = () => {
        rememberCaret();
        syncTableHtml(editor);
      };
      const onTableCaret = () => {
        rememberCaret();
        restoreTableCaret(editor.root, tableCaretRef.current);
      };
      const onTableBlur = () => {
        tableEditingRef.current = false;
        tableCaretRef.current = null;
        syncTableHtml(editor);
        originalUpdate("silent");
      };

      const onSelectionChange = () => {
        updateSlashMenuRef.current(editor);
      };

      editor.root.addEventListener("table-focus", onTableFocus);
      editor.root.addEventListener("table-change", onTableChange);
      editor.root.addEventListener("table-caret", onTableCaret);
      editor.root.addEventListener("table-blur", onTableBlur);
      editor.root.addEventListener("keyup", onSelectionChange);
      editor.root.addEventListener("mouseup", onSelectionChange);
      editor.on("text-change", onSelectionChange);
      editor.on("selection-change", onSelectionChange);

      detach = () => {
        selection.update = originalUpdate;
        editor.root.removeEventListener("table-focus", onTableFocus);
        editor.root.removeEventListener("table-change", onTableChange);
        editor.root.removeEventListener("table-caret", onTableCaret);
        editor.root.removeEventListener("table-blur", onTableBlur);
        editor.root.removeEventListener("keyup", onSelectionChange);
        editor.root.removeEventListener("mouseup", onSelectionChange);
        editor.off("text-change", onSelectionChange);
        editor.off("selection-change", onSelectionChange);
        if (slashTimerRef.current) {
          window.clearTimeout(slashTimerRef.current);
        }
      };
    };

    attach();
    return () => {
      cancelled = true;
      detach?.();
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "f") {
        event.preventDefault();
        setFindOpen(true);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    const onSlashKeyDown = (event: KeyboardEvent) => {
      if (!slashOpenRef.current) return;

      const commands = slashCommandsRef.current;
      if (event.key === "ArrowDown") {
        event.preventDefault();
        const next = commands.length
          ? (slashActiveRef.current + 1) % commands.length
          : 0;
        slashActiveRef.current = next;
        setSlashActive(next);
        return;
      }

      if (event.key === "ArrowUp") {
        event.preventDefault();
        const next = commands.length
          ? (slashActiveRef.current - 1 + commands.length) % commands.length
          : 0;
        slashActiveRef.current = next;
        setSlashActive(next);
        return;
      }

      if (event.key === "Enter" || event.key === "Tab") {
        event.preventDefault();
        const command = commands[slashActiveRef.current];
        if (command) applySlashCommandRef.current(command);
        else closeSlashMenu();
        return;
      }

      if (event.key === "Escape") {
        event.preventDefault();
        closeSlashMenu();
      }
    };

    window.addEventListener("keydown", onSlashKeyDown, true);
    return () => window.removeEventListener("keydown", onSlashKeyDown, true);
  }, []);

  const handleEditorChange = (
    _content: string,
    _delta: unknown,
    source: string,
    editor: { getText: () => string; getHTML: () => string; getContents: () => unknown }
  ) => {
    const quill = getEditor();
    if (!quill) return;

    if (tableEditingRef.current) {
      tableCaretRef.current = saveTableCaret(quill.root);
      syncTableHtml(quill);
      return;
    }

    const text = editor.getText();
    const count = getWordsCount(text);

    if (
      source === "user" &&
      count > TEXT_LIMIT &&
      count >= previousCountRef.current
    ) {
      if (lastValidDeltaRef.current) {
        quill.setContents(lastValidDeltaRef.current, "silent");
      }
      setWordCount(previousCountRef.current);
      return;
    }

    previousCountRef.current = count;
    lastValidDeltaRef.current = editor.getContents();
    setWordCount(count);
    setCharacterCount(getCharactersCount(text));
    const html = editor.getHTML();
    setQuillValue(html);
    onChange(html);
    hydrateSocialEmbeds(quill.root);
    hydrateEmbedRemoveButtons(quill.root);
    updateSlashMenuRef.current(quill);
  };

  const handleImageModalOpen: React.Dispatch<React.SetStateAction<boolean>> = (
    next
  ) => {
    setImageUploadModalOpen((current) => {
      const open = typeof next === "function" ? next(current) : next;
      if (!open) resetImageUpload();
      return open;
    });
  };

  const findMatches = (query: string) => {
    const editor = getEditor();
    if (!editor || !query) return [];

    const text = editor.getText().toLowerCase();
    const needle = query.toLowerCase();
    const matches: number[] = [];
    let index = text.indexOf(needle);

    while (index !== -1) {
      matches.push(index);
      index = text.indexOf(needle, index + needle.length);
    }

    return matches;
  };

  const selectMatch = (direction: 1 | -1) => {
    const editor = getEditor();
    const matches = findMatches(findQuery);
    setMatchCount(matches.length);
    if (!editor || !matches.length) return;

    const nextIndex =
      (matchIndex + direction + matches.length) % matches.length;
    setMatchIndex(nextIndex);
    editor.setSelection(matches[nextIndex], findQuery.length);
  };

  const replaceCurrent = () => {
    const editor = getEditor();
    const matches = findMatches(findQuery);
    if (!editor || !matches.length) return;

    const index = matches[Math.min(matchIndex, matches.length - 1)];
    editor.deleteText(index, findQuery.length, "user");
    editor.insertText(index, replaceValue, "user");
    editor.setSelection(index + replaceValue.length, 0);
  };

  const replaceAll = () => {
    const editor = getEditor();
    if (!editor || !findQuery) return;

    const matches = findMatches(findQuery).reverse();
    matches.forEach((index) => {
      editor.deleteText(index, findQuery.length, "user");
      editor.insertText(index, replaceValue, "user");
    });
  };

  const handleEditorClick = (event: React.MouseEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement;
    if (target.tagName === "IMG" && target.closest(".ql-editor")) {
      selectedImageRef.current = target as HTMLImageElement;
      setSelectedImage(true);
      return;
    }

    selectedImageRef.current = null;
    setSelectedImage(false);
  };

  const resizeSelectedImage = (width: string) => {
    const image = selectedImageRef.current;
    const editor = getEditor();
    if (!image || !editor) return;

    image.setAttribute("width", width);
    emitHtml();
  };

  const captionSelectedImage = () => {
    const image = selectedImageRef.current;
    if (!image) return;

    const caption = window.prompt("Image caption", image.getAttribute("alt") || "");
    if (caption === null) return;

    image.setAttribute("alt", caption);
    emitHtml();
  };

  const handleDrop = async (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDropActive(false);
    const file = event.dataTransfer.files?.[0];
    if (!file) return;

    try {
      await insertImageFile(file);
    } catch (error) {
      window.alert(
        error instanceof Error ? error.message : "Could not insert that image."
      );
    }
  };

  const handlePaste = async (event: React.ClipboardEvent<HTMLDivElement>) => {
    const file = Array.from(event.clipboardData.files).find((item) =>
      item.type.startsWith("image/")
    );
    if (!file) return;

    event.preventDefault();
    try {
      await insertImageFile(file);
    } catch (error) {
      window.alert(
        error instanceof Error ? error.message : "Could not paste that image."
      );
    }
  };

  const closeLinkPreviewModal = () => {
    setLinkPreviewOpen(false);
    setLinkPreviewUrl("");
    setLinkPreviewError("");
    setLinkPreviewLoading(false);
  };

  const handleLinkPreview = async () => {
    const rawUrl = linkPreviewUrl.trim();
    const url = /^https?:\/\//i.test(rawUrl) ? rawUrl : `https://${rawUrl}`;

    if (!rawUrl || !isValidImageUrl(url)) {
      setLinkPreviewError("Enter a valid http(s) URL.");
      return;
    }

    try {
      setLinkPreviewLoading(true);
      setLinkPreviewError("");
      const preview = await fetchLinkPreview(url);
      insertLinkPreview(quillRef, preview);
      closeLinkPreviewModal();
      emitHtml();
    } catch {
      setLinkPreviewError("Could not load a preview for that URL.");
      setLinkPreviewLoading(false);
    }
  };

  const handleEmbedRemoveClick = (event: React.MouseEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement;
    const button = target.closest(".ql-embed-remove");
    if (!button) return false;

    event.preventDefault();
    event.stopPropagation();

    const embed = button.closest(EMBED_BLOCK_SELECTOR);
    const editor = getEditor();
    if (!embed || !editor) return true;

    const blot = Quill.find(embed);
    if (!blot) return true;

    tableEditingRef.current = false;
    tableCaretRef.current = null;
    editor.deleteText(editor.getIndex(blot), 1, "user");
    emitHtml();
    return true;
  };

  const visibleSlashCommands = slashOpen
    ? filterSlashCommands(slashQuery)
    : [];

  return (
    <div className="relative" ref={editorShellRef}>
      <EditorToolsBar
        onUndo={() => getEditor()?.history.undo()}
        onRedo={() => getEditor()?.history.redo()}
        onFind={() => setFindOpen(true)}
        onInsertTable={() => insertTable(quillRef)}
        onSocialEmbed={() => setSocialMediaEmbedModalOpen(true)}
        onLinkPreview={() => setLinkPreviewOpen(true)}
      />

      {findOpen && (
        <FindReplaceBar
          query={findQuery}
          replacement={replaceValue}
          matchLabel={
            findQuery
              ? `${matchCount} match${matchCount === 1 ? "" : "es"}`
              : "Type to search"
          }
          onQueryChange={(next) => {
            setFindQuery(next);
            const matches = findMatches(next);
            setMatchCount(matches.length);
            setMatchIndex(0);
          }}
          onReplacementChange={setReplaceValue}
          onFindNext={() => selectMatch(1)}
          onFindPrevious={() => selectMatch(-1)}
          onReplace={replaceCurrent}
          onReplaceAll={replaceAll}
          onClose={() => setFindOpen(false)}
        />
      )}

      {selectedImage && (
        <div className="flex flex-wrap items-center gap-2 border-b border-gray-200 px-4 py-2 text-sm dark:border-gray-700">
          <span className="text-gray-500 dark:text-gray-400">Image</span>
          <button type="button" className="editor-tool-btn" onClick={() => resizeSelectedImage("240")}>
            Small
          </button>
          <button type="button" className="editor-tool-btn" onClick={() => resizeSelectedImage("480")}>
            Medium
          </button>
          <button type="button" className="editor-tool-btn" onClick={() => resizeSelectedImage("100%")}>
            Full
          </button>
          <button type="button" className="editor-tool-btn" onClick={captionSelectedImage}>
            Caption
          </button>
        </div>
      )}

      <div
        className={`px-6 py-4 ${
          limitReached
            ? "border-2 border-red-300 dark:border-red-600 rounded-lg"
            : "border-0"
        } ${dropActive ? "ring-2 ring-purple-400" : ""}`}
        onClick={(event) => {
          if (handleEmbedRemoveClick(event)) return;
          handleEditorClick(event);
        }}
        onDragOver={(event) => {
          event.preventDefault();
          setDropActive(true);
        }}
        onDragLeave={() => setDropActive(false)}
        onDrop={handleDrop}
        onPaste={handlePaste}
      >
        <ReactQuill
          value={quillValue}
          ref={quillRef}
          modules={modules}
          formats={formats}
          className="rich-text-editor"
          placeholder={"Start writing your content... ✨"}
          onChange={handleEditorChange}
        />

        {slashOpen && (
          <SlashCommandMenu
            commands={visibleSlashCommands}
            activeIndex={slashActive}
            position={slashPosition}
            onHover={(index) => {
              slashActiveRef.current = index;
              setSlashActive(index);
            }}
            onSelect={applySlashCommand}
          />
        )}

        {limitReached && (
          <div className="flex items-center gap-2 mt-2 text-red-600 dark:text-red-300 text-sm">
            Content limit reached
          </div>
        )}
      </div>

      <div className="bg-white dark:bg-gray-800 px-6 py-3 border-t border-gray-100 dark:border-gray-700">
        <p className="text-gray-600 dark:text-gray-400 text-sm text-right">
          <span
            className={`font-medium ${
              limitReached
                ? "text-red-600 dark:text-red-300"
                : "text-gray-900 dark:text-white"
            }`}
          >
            {wordCount}
          </span>
          /{TEXT_LIMIT} words
          <span className="mx-2">·</span>
          {characterCount} characters
          <span className="mx-2">·</span>
          {readingTime} min read
        </p>
      </div>

      <EmbedOptionsMenu
        showEmbedMenu={showEmbedMenu}
        setShowEmbedMenu={setShowEmbedMenu}
        setVideoEmbedModalOpen={setVideoEmbedModalOpen}
        setImageUploadModalOpen={handleImageModalOpen}
        setSocialMediaEmbedModalOpen={setSocialMediaEmbedModalOpen}
      />

      <VideoEmbedModal
        errors={errors}
        videoUrl={videoUrl}
        setErrors={setErrors}
        setVideoUrl={setVideoUrl}
        videoProviders={videoProviders}
        handleEmbedVideo={handleEmbedVideo}
        selectedProvider={selectedProvider}
        videoEmbedModalOpen={videoEmbedModalOpen}
        setSelectedProvider={setSelectedProvider}
        setVideoEmbedModalOpen={setVideoEmbedModalOpen}
      />

      <ImageUploadModal
        file={imageFile}
        imageUrl={imageUrl}
        imageCaption={imageCaption}
        error={imageError}
        onFileChange={onFileChange}
        onImageUrlChange={setImageUrl}
        onImageCaptionChange={setImageCaption}
        handleEmbedImage={handleEmbedImage}
        imageUploadModalOpen={imageUploadModalOpen}
        setImageUploadModalOpen={handleImageModalOpen}
      />

      <LinkPreviewModal
        open={linkPreviewOpen}
        url={linkPreviewUrl}
        error={linkPreviewError}
        loading={linkPreviewLoading}
        onUrlChange={(next) => {
          setLinkPreviewUrl(next);
          setLinkPreviewError("");
        }}
        onClose={closeLinkPreviewModal}
        onEmbed={handleLinkPreview}
      />

      <SocialMediaEmbedModal
        postUrl={postUrl}
        errors={postErrors}
        setPostUrl={setPostUrl}
        setErrors={setPostErrors}
        handleEmbedPost={handleEmbedPost}
        selectedProvider={selectedPostProvider}
        socialMediaProviders={socialMediaProviders}
        setSelectedProvider={setSelectedPostProvider}
        socialMediaEmbedModalOpen={socialMediaEmbedModalOpen}
        setSocialMediaEmbedModalOpen={setSocialMediaEmbedModalOpen}
      />
    </div>
  );
};

export default RichTextEditor;
