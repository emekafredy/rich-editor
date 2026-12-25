import {
  Document,
  ExternalHyperlink,
  HeadingLevel,
  ImageRun,
  Packer,
  Paragraph,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
  type IParagraphOptions,
} from "docx";
import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";

import { downloadBlob, escapeHtml, safeNoteFilename } from "./utils";

type NoteDownloadInput = {
  title: string;
  content: string;
};

type InlineChild = TextRun | ExternalHyperlink | ImageRun;

type RunStyle = {
  bold?: boolean;
  italics?: boolean;
  underline?: boolean;
  strike?: boolean;
};

const toRunOptions = (text: string, style: RunStyle = {}) => ({
  text,
  bold: style.bold,
  italics: style.italics,
  strike: style.strike,
  underline: style.underline ? {} : undefined,
});

const headingMap = {
  h1: HeadingLevel.HEADING_1,
  h2: HeadingLevel.HEADING_2,
  h3: HeadingLevel.HEADING_3,
  h4: HeadingLevel.HEADING_4,
  h5: HeadingLevel.HEADING_5,
  h6: HeadingLevel.HEADING_6,
} as const;

const waitForImages = async (root: HTMLElement) => {
  const images = Array.from(root.querySelectorAll("img"));
  await Promise.all(
    images.map(
      (image) =>
        new Promise<void>((resolve) => {
          if (image.complete) {
            resolve();
            return;
          }
          image.onload = () => resolve();
          image.onerror = () => resolve();
        })
    )
  );
};

const replaceMediaWithLinks = (root: HTMLElement) => {
  root.querySelectorAll("iframe, video").forEach((media) => {
    const src = media.getAttribute("src") || "";
    const fallback = document.createElement("p");
    fallback.textContent = src ? `Video: ${src}` : "Video";
    media.replaceWith(fallback);
  });
};

const createExportRoot = (title: string, content: string) => {
  const root = document.createElement("div");
  root.className = "note-export-root";
  root.setAttribute("data-note-export", "true");
  root.setAttribute("aria-hidden", "true");
  root.setAttribute("inert", "");
  root.innerHTML = `<h1>${escapeHtml(title.trim() || "Untitled")}</h1>${content}`;
  root.querySelectorAll(".ql-embed-remove").forEach((button) => button.remove());
  replaceMediaWithLinks(root);
  document.body.appendChild(root);
  return root;
};

const detectImageType = (
  src: string
): "jpg" | "png" | "gif" | "bmp" => {
  if (src.startsWith("data:image/jpeg") || src.startsWith("data:image/jpg")) {
    return "jpg";
  }
  if (src.startsWith("data:image/gif")) return "gif";
  if (src.startsWith("data:image/bmp")) return "bmp";
  return "png";
};

const loadImageBytes = async (
  src: string
): Promise<{ data: Uint8Array; width: number; height: number; type: "jpg" | "png" | "gif" | "bmp" } | null> => {
  try {
    const image = new Image();
    image.crossOrigin = "anonymous";
    const loaded = await new Promise<HTMLImageElement>((resolve, reject) => {
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error("Could not load image"));
      image.src = src;
    });

    const canvas = document.createElement("canvas");
    canvas.width = loaded.naturalWidth || 480;
    canvas.height = loaded.naturalHeight || 320;
    const context = canvas.getContext("2d");
    if (!context) return null;
    context.drawImage(loaded, 0, 0);
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/png")
    );
    if (!blob) return null;

    return {
      data: new Uint8Array(await blob.arrayBuffer()),
      width: canvas.width,
      height: canvas.height,
      type: "png",
    };
  } catch {
    if (!src.startsWith("data:image/")) return null;
    const [, meta, data] = src.match(/^data:(image\/[a-zA-Z0-9+.-]+);base64,(.*)$/) || [];
    if (!data) return null;
    const binary = atob(data);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
    return {
      data: bytes,
      width: 480,
      height: 320,
      type: detectImageType(meta || src),
    };
  }
};

const collectInline = async (
  node: Node,
  style: RunStyle = {}
): Promise<InlineChild[]> => {
  if (node.nodeType === Node.TEXT_NODE) {
    const text = node.textContent || "";
    return text ? [new TextRun(toRunOptions(text, style))] : [];
  }

  if (!(node instanceof HTMLElement)) return [];

  const tag = node.tagName.toLowerCase();
  if (tag === "br") return [new TextRun({ break: 1 })];

  if (tag === "img") {
    const src = node.getAttribute("src") || "";
    const image = src ? await loadImageBytes(src) : null;
    if (!image) {
      return [new TextRun({ text: node.getAttribute("alt") || "[Image]", italics: true })];
    }
    const maxWidth = 480;
    const scale = image.width > maxWidth ? maxWidth / image.width : 1;
    return [
      new ImageRun({
        type: image.type,
        data: image.data,
        transformation: {
          width: Math.round(image.width * scale),
          height: Math.round(image.height * scale),
        },
      }),
    ];
  }

  const nextStyle: RunStyle = {
    bold: style.bold || tag === "strong" || tag === "b",
    italics: style.italics || tag === "em" || tag === "i",
    underline: style.underline || tag === "u",
    strike: style.strike || tag === "s" || tag === "strike",
  };

  const children = (
    await Promise.all(
      Array.from(node.childNodes).map((child) => collectInline(child, nextStyle))
    )
  ).flat();

  if (tag === "a") {
    const href = node.getAttribute("href") || "";
    if (!href) return children;
    return [
      new ExternalHyperlink({
        link: href,
        children: children.length
          ? children
          : [new TextRun({ text: href, style: "Hyperlink" })],
      }),
    ];
  }

  return children;
};

const paragraphFrom = async (
  element: HTMLElement,
  extras: IParagraphOptions = {}
) => {
  const children = await collectInline(element);
  return new Paragraph({
    ...extras,
    children: children.length ? children : [new TextRun("")],
  });
};

const convertBlocks = async (
  parent: HTMLElement
): Promise<(Paragraph | Table)[]> => {
  const blocks: (Paragraph | Table)[] = [];

  for (const node of Array.from(parent.childNodes)) {
    if (node.nodeType === Node.TEXT_NODE) {
      const text = node.textContent?.trim();
      if (text) blocks.push(new Paragraph({ children: [new TextRun(text)] }));
      continue;
    }

    if (!(node instanceof HTMLElement)) continue;
    if (node.classList.contains("ql-embed-remove")) continue;

    const tag = node.tagName.toLowerCase();

    if (tag in headingMap) {
      blocks.push(
        await paragraphFrom(node, {
          heading: headingMap[tag as keyof typeof headingMap],
        })
      );
      continue;
    }

    if (tag === "p" || tag === "div") {
      if (
        node.classList.contains("ql-table-embed") ||
        node.querySelector(":scope > table")
      ) {
        const table = node.querySelector("table");
        if (table) blocks.push(await convertTable(table));
        continue;
      }

      if (
        node.classList.contains("ql-link-preview") ||
        node.classList.contains("ql-twitter-embed") ||
        node.classList.contains("ql-facebook-embed") ||
        node.classList.contains("ql-instagram-embed") ||
        node.classList.contains("ql-tiktok-embed")
      ) {
        const link = node.querySelector("a");
        const href = link?.getAttribute("href") || node.getAttribute("data-url") || "";
        const label = (node.textContent || href || "Embedded content").trim();
        blocks.push(
          new Paragraph({
            children: href
              ? [
                  new ExternalHyperlink({
                    link: href,
                    children: [new TextRun({ text: label, style: "Hyperlink" })],
                  }),
                ]
              : [new TextRun(label)],
          })
        );
        continue;
      }

      if (node.querySelector("iframe, video")) {
        const frame = node.querySelector("iframe, video");
        const src = frame?.getAttribute("src") || "";
        blocks.push(
          new Paragraph({
            children: [new TextRun(src ? `Video: ${src}` : "Video")],
          })
        );
        continue;
      }

      if (node.children.length && !node.querySelector("img, a, strong, em, b, i, u, s")) {
        blocks.push(...(await convertBlocks(node)));
        continue;
      }

      blocks.push(await paragraphFrom(node));
      continue;
    }

    if (tag === "blockquote") {
      blocks.push(
        await paragraphFrom(node, {
          indent: { left: 420 },
        })
      );
      continue;
    }

    if (tag === "pre") {
      blocks.push(
        new Paragraph({
          children: [new TextRun({ text: node.textContent || "", font: "Courier New" })],
        })
      );
      continue;
    }

    if (tag === "ul" || tag === "ol") {
      const items = Array.from(node.children).filter(
        (child) => child.tagName.toLowerCase() === "li"
      );
      for (const [index, item] of items.entries()) {
        const checked =
          item.getAttribute("data-checked") ||
          node.getAttribute("data-checked");
        const prefix =
          checked === "true"
            ? "☑ "
            : checked === "false"
              ? "☐ "
              : tag === "ol"
                ? `${index + 1}. `
                : "• ";
        const children = await collectInline(item);
        blocks.push(
          new Paragraph({
            children: [new TextRun(prefix), ...children],
          })
        );
      }
      continue;
    }

    if (tag === "table") {
      blocks.push(await convertTable(node));
      continue;
    }

    if (tag === "img") {
      const children = await collectInline(node);
      blocks.push(new Paragraph({ children }));
      continue;
    }

    if (tag === "iframe" || tag === "video") {
      const src = node.getAttribute("src") || "";
      blocks.push(
        new Paragraph({
          children: [new TextRun(src ? `Video: ${src}` : "Video")],
        })
      );
      continue;
    }

    blocks.push(...(await convertBlocks(node)));
  }

  return blocks;
};

const convertTable = async (table: HTMLElement) => {
  const rows = Array.from(table.querySelectorAll("tr"));
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: await Promise.all(
      rows.map(async (row) => {
        const cells = Array.from(row.querySelectorAll("th, td"));
        return new TableRow({
          children: await Promise.all(
            cells.map(async (cell) => {
              const children = await collectInline(cell);
              return new TableCell({
                width: { size: 100 / Math.max(cells.length, 1), type: WidthType.PERCENTAGE },
                children: [
                  new Paragraph({
                    children: children.length ? children : [new TextRun("")],
                  }),
                ],
              });
            })
          ),
        });
      })
    ),
  });
};

export const createNotePdfBlob = async ({
  title,
  content,
}: NoteDownloadInput): Promise<Blob> => {
  const root = createExportRoot(title, content);

  try {
    await waitForImages(root);
    const canvas = await html2canvas(root, {
      backgroundColor: "#ffffff",
      scale: 2,
      useCORS: true,
      onclone: (clonedDoc) => {
        clonedDoc.documentElement.classList.remove("dark");
      },
    });
    const image = canvas.toDataURL("image/jpeg", 0.95);
    const pdf = new jsPDF({ unit: "pt", format: "a4" });
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    const margin = 28;
    const imageWidth = pageWidth - margin * 2;
    const imageHeight = (canvas.height * imageWidth) / canvas.width;
    let heightLeft = imageHeight;
    let offset = margin;

    pdf.addImage(image, "JPEG", margin, offset, imageWidth, imageHeight);
    heightLeft -= pageHeight - margin * 2;

    while (heightLeft > 0) {
      offset = margin - (imageHeight - heightLeft);
      pdf.addPage();
      pdf.addImage(image, "JPEG", margin, offset, imageWidth, imageHeight);
      heightLeft -= pageHeight - margin * 2;
    }

    return pdf.output("blob");
  } finally {
    root.remove();
  }
};

export const downloadNotePdf = async ({
  title,
  content,
}: NoteDownloadInput): Promise<void> => {
  const blob = await createNotePdfBlob({ title, content });
  downloadBlob(`${safeNoteFilename(title)}.pdf`, blob);
};

export const downloadNoteDocx = async ({
  title,
  content,
}: NoteDownloadInput): Promise<void> => {
  const parsed = new DOMParser().parseFromString(content, "text/html");
  parsed.querySelectorAll(".ql-embed-remove").forEach((button) => button.remove());

  const children = [
    new Paragraph({
      heading: HeadingLevel.HEADING_1,
      children: [new TextRun(title.trim() || "Untitled")],
    }),
    ...(await convertBlocks(parsed.body)),
  ];

  const documentFile = new Document({
    sections: [{ children }],
  });
  const blob = await Packer.toBlob(documentFile);
  downloadBlob(`${safeNoteFilename(title)}.docx`, blob);
};
