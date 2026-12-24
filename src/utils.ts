import { SupportedProvidersType } from "./types/form";

export const formatYouTubeVideoUrl = (videoUrl: string): string => {
  const youtubeURLRegex =
    /^(https?:\/\/)?(www\.)?(youtube\.com\/(watch\?.*v=|embed\/|v\/)|youtu\.be\/)([^"&?\/\s]{11})/;
  const match = videoUrl.match(youtubeURLRegex);

  if (match) {
    const videoId = match[5];
    const formattedUrl = `https://www.youtube.com/embed/${videoId}`;
    return formattedUrl;
  } else {
    return videoUrl;
  }
};

export const formatVimeoVideoUrl = (videoUrl: string): string => {
  const vimeoRegex = /^(https?:\/\/)?(www\.)?(vimeo\.com\/)(\d+)/;
  const match = videoUrl.match(vimeoRegex);

  if (match) {
    const videoId = match[4];
    const formattedUrl = `https://player.vimeo.com/video/${videoId}`;
    return formattedUrl;
  } else {
    return videoUrl;
  }
};

export const validateUrl = (
  url: string,
  provider: SupportedProvidersType
): boolean => {
  const providerRegexMap: Record<SupportedProvidersType, RegExp> = {
    youtube: /youtube\.com/,
    vimeo: /vimeo\.com/,
    twitter: /(twitter\.com|x\.com)/,
    facebook: /facebook\.com/,
    instagram: /instagram\.com/,
    tiktok: /tiktok\.com/,
  };

  const providerRegex = providerRegexMap[provider];
  return providerRegex.test(url);
};

export const getWordsCount = (text: string): number => {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
};

export const stripHtml = (html: string): string => {
  const doc = new DOMParser().parseFromString(html, "text/html");
  return (doc.body.textContent || "").replace(/\s+/g, " ").trim();
};

export const getFirstImageSrc = (html: string): string => {
  const doc = new DOMParser().parseFromString(html, "text/html");
  return doc.querySelector("img")?.getAttribute("src") || "";
};

export const formatHumanDate = (value: string): string => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  const diffMs = date.getTime() - Date.now();
  const absMs = Math.abs(diffMs);
  const minute = 60 * 1000;
  const hour = 60 * minute;
  const day = 24 * hour;
  const formatter = new Intl.RelativeTimeFormat(undefined, { numeric: "auto" });

  if (absMs < minute) return formatter.format(Math.round(diffMs / 1000), "second");
  if (absMs < hour) return formatter.format(Math.round(diffMs / minute), "minute");
  if (absMs < day) return formatter.format(Math.round(diffMs / hour), "hour");
  if (absMs < 7 * day) return formatter.format(Math.round(diffMs / day), "day");

  return date.toLocaleString(undefined, {
    month: "long",
    day: "numeric",
    year: date.getFullYear() === new Date().getFullYear() ? undefined : "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
};

export const normalizeTags = (tags: unknown): string[] => {
  if (!Array.isArray(tags)) return [];

  const seen = new Set<string>();
  const normalized: string[] = [];

  tags.forEach((tag) => {
    if (typeof tag !== "string") return;
    const value = tag.trim();
    if (!value) return;
    const key = value.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    normalized.push(value);
  });

  return normalized;
};

export const escapeHtml = (value: string): string =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

export const readFileAsDataUrl = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error ?? new Error("Failed to read file"));
    reader.readAsDataURL(file);
  });

export const getCharactersCount = (text: string): number =>
  text.replace(/\n$/, "").length;

export const getReadingTimeMinutes = (wordCount: number): number =>
  Math.max(1, Math.ceil(wordCount / 200));

export const isSupportedImageFile = (file: File): boolean =>
  /^image\/(png|jpeg)$/.test(file.type);

export const isValidImageUrl = (url: string): boolean => {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
};

export const downloadBlob = (filename: string, blob: Blob): void => {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
};

export const downloadFile = (
  filename: string,
  content: string,
  type: string
): void => {
  downloadBlob(filename, new Blob([content], { type }));
};

export const safeNoteFilename = (title: string): string =>
  (title.trim() || "Untitled").replace(/[\\/:*?"<>|]+/g, "-").slice(0, 80);

const nodeToMarkdown = (node: Node): string => {
  if (node.nodeType === Node.TEXT_NODE) {
    return node.textContent || "";
  }

  if (!(node instanceof HTMLElement)) {
    return "";
  }

  const children = Array.from(node.childNodes).map(nodeToMarkdown).join("");
  const tag = node.tagName.toLowerCase();

  if (tag === "h1") return `# ${children.trim()}\n\n`;
  if (tag === "h2") return `## ${children.trim()}\n\n`;
  if (tag === "h3") return `### ${children.trim()}\n\n`;
  if (tag === "h4") return `#### ${children.trim()}\n\n`;
  if (tag === "h5") return `##### ${children.trim()}\n\n`;
  if (tag === "h6") return `###### ${children.trim()}\n\n`;
  if (tag === "p") return `${children.trim()}\n\n`;
  if (tag === "br") return "\n";
  if (tag === "strong" || tag === "b") return `**${children}**`;
  if (tag === "em" || tag === "i") return `*${children}*`;
  if (tag === "u") return children;
  if (tag === "s" || tag === "strike") return `~~${children}~~`;
  if (tag === "blockquote") return `> ${children.trim()}\n\n`;
  if (tag === "pre" || tag === "code") return `\`${children}\``;
  if (tag === "a") {
    const href = node.getAttribute("href") || "";
    return `[${children || href}](${href})`;
  }
  if (tag === "img") {
    const src = node.getAttribute("src") || "";
    const alt = node.getAttribute("alt") || "image";
    return `![${alt}](${src})\n\n`;
  }
  if (tag === "li") {
    const checked = node.parentElement?.getAttribute("data-checked");
    if (checked === "true") return `- [x] ${children.trim()}\n`;
    if (checked === "false") return `- [ ] ${children.trim()}\n`;
    const ordered = node.parentElement?.tagName.toLowerCase() === "ol";
    return `${ordered ? "1." : "-"} ${children.trim()}\n`;
  }
  if (tag === "ul" || tag === "ol") return `${children}\n`;
  if (tag === "table") {
    const rows = Array.from(node.querySelectorAll("tr")).map((row) =>
      Array.from(row.querySelectorAll("th,td")).map(
        (cell) => cell.textContent?.trim() || ""
      )
    );
    if (!rows.length) return "";
    const [header, ...body] = rows;
    const divider = header.map(() => "---");
    return [header, divider, ...body]
      .map((cols) => `| ${cols.join(" | ")} |`)
      .join("\n")
      .concat("\n\n");
  }

  return children;
};

export const htmlToMarkdown = (html: string): string => {
  const doc = new DOMParser().parseFromString(html, "text/html");
  return `${nodeToMarkdown(doc.body).replace(/\n{3,}/g, "\n\n").trim()}\n`;
};

export type NoteDraft = {
  title: string;
  content: string;
  tags?: string[];
  updatedAt: string;
};

export const getDraftKey = (noteId?: string): string =>
  noteId ? `rich-text-draft-${noteId}` : "rich-text-draft-new";

export const loadDraft = (noteId?: string): NoteDraft | null => {
  try {
    const raw = localStorage.getItem(getDraftKey(noteId));
    return raw ? (JSON.parse(raw) as NoteDraft) : null;
  } catch {
    return null;
  }
};

export const saveDraft = (
  draft: Omit<NoteDraft, "updatedAt">,
  noteId?: string
): void => {
  const payload: NoteDraft = {
    ...draft,
    updatedAt: new Date().toISOString(),
  };
  localStorage.setItem(getDraftKey(noteId), JSON.stringify(payload));
};

export const clearDraft = (noteId?: string): void => {
  localStorage.removeItem(getDraftKey(noteId));
};
