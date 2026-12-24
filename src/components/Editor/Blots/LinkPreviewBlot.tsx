import { Quill } from "react-quill";
import { escapeHtml } from "../../../utils";
import { ensureEmbedRemoveButton } from "../embedRemove";

const BlockEmbed = Quill.import("blots/block/embed");

export type LinkPreviewValue = {
  url: string;
  title?: string;
  description?: string;
  image?: string;
};

class LinkPreviewBlot extends BlockEmbed {
  static blotName = "linkPreview";
  static tagName = "div";
  static className = "ql-link-preview";

  static create(value: LinkPreviewValue) {
    const node = super.create() as HTMLElement;
    const url = value?.url || "";
    const title = value?.title || url;
    const description = value?.description || "";
    const image = value?.image || "";

    node.setAttribute("contenteditable", "false");
    node.setAttribute("data-url", url);
    node.setAttribute("data-title", title);
    node.setAttribute("data-description", description);
    if (image) node.setAttribute("data-image", image);

    node.innerHTML = `
      <a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer" class="ql-link-preview-card">
        ${
          image
            ? `<img src="${escapeHtml(image)}" alt="" class="ql-link-preview-image" />`
            : ""
        }
        <span class="ql-link-preview-body">
          <strong>${escapeHtml(title)}</strong>
          ${description ? `<span>${escapeHtml(description)}</span>` : ""}
          <em>${escapeHtml(url)}</em>
        </span>
      </a>
    `;

    ensureEmbedRemoveButton(node);
    return node;
  }

  static value(node: HTMLElement): LinkPreviewValue {
    return {
      url: node.getAttribute("data-url") || "",
      title: node.getAttribute("data-title") || "",
      description: node.getAttribute("data-description") || "",
      image: node.getAttribute("data-image") || "",
    };
  }
}

export const fetchLinkPreview = async (
  url: string
): Promise<LinkPreviewValue> => {
  try {
    const response = await fetch(
      `https://api.microlink.io/?url=${encodeURIComponent(url)}`
    );
    const payload = await response.json();
    const data = payload?.data || {};

    return {
      url,
      title: data.title || new URL(url).hostname,
      description: data.description || "",
      image: data.image?.url || "",
    };
  } catch {
    let hostname = url;
    try {
      hostname = new URL(url).hostname;
    } catch {
      hostname = url;
    }

    return {
      url,
      title: hostname,
      description: url,
    };
  }
};

export const insertLinkPreview = (
  quillRef: { current: { getEditor: () => any } | null },
  preview: LinkPreviewValue
) => {
  const editor = quillRef.current?.getEditor();
  if (!editor) return;

  const range = editor.getSelection(true);
  editor.insertText(range.index, "\n");
  editor.insertEmbed(range.index + 1, "linkPreview", preview, "user");
  editor.insertText(range.index + 2, "\n");
};

export default LinkPreviewBlot;
