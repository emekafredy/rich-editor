import { Quill } from "react-quill";
import { escapeHtml } from "../../../utils";
import { ensureEmbedRemoveButton } from "../embedRemove";

class InstagramBlot extends Quill.import("blots/embed") {
  static blotName = "instagram";
  static tagName = "div";
  static className = "ql-instagram-embed";

  static create(value: { url?: string }) {
    const node = super.create(value);
    const url = value?.url || "";

    node.setAttribute("data-url", url);
    node.setAttribute("contenteditable", "false");
    node.innerHTML = this.getInstagramEmbed(url);
    ensureEmbedRemoveButton(node);
    return node;
  }

  static value(node: HTMLElement) {
    return { url: node.getAttribute("data-url") || "" };
  }

  static getInstagramEmbed(url: string) {
    if (!url) return "";

    const safeUrl = escapeHtml(url);
    return `<blockquote
                class="instagram-media"
                data-instgrm-captioned
                data-instgrm-permalink="${safeUrl}"
                data-instgrm-version="14"
                style="background:#FFF; border:0; border-radius:3px; box-shadow:0 0 1px 0 rgba(0,0,0,0.5),0 1px 10px 0 rgba(0,0,0,0.15); margin: 1px; width:100%; padding:0;">
                <a
                  href="${safeUrl}"
                  style="background:#FFFFFF; line-height:0; padding:0 0; text-align:center; text-decoration:none; width:100%;"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <p> View Post on Instagram </p>
                </a>
              </blockquote>`;
  }
}

export const embedInstagramLink = (quill: any, url: string) => {
  const editor = (quill.current as any).getEditor();
  const range = editor.getSelection(true);

  editor.insertText(range.index, "\n");
  editor.insertEmbed(range.index + 1, "instagram", { url }, "user");
  editor.insertText(range.index + 2, "\n");
};

export default InstagramBlot;
