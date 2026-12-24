import { Quill } from "react-quill";
import { escapeHtml } from "../../../utils";
import { ensureEmbedRemoveButton } from "../embedRemove";

class TikTokBlot extends Quill.import("blots/embed") {
  static blotName = "tiktok";
  static tagName = "div";
  static className = "ql-tiktok-embed";

  static create(value: { url?: string }) {
    const node = super.create(value);
    const url = value?.url || "";

    node.setAttribute("data-url", url);
    node.setAttribute("contenteditable", "false");
    node.innerHTML = this.getTikTokEmbed(url);
    ensureEmbedRemoveButton(node);
    return node;
  }

  static value(node: HTMLElement) {
    return { url: node.getAttribute("data-url") || "" };
  }

  static getTikTokEmbed(url: string) {
    if (!url) return "";

    const safeUrl = escapeHtml(url);
    const match = url.match(/\/video\/(\d+)/);

    if (!match) {
      return `<p><a href="${safeUrl}" target="_blank" rel="noopener noreferrer">View TikTok post</a></p>`;
    }

    const videoId = match[1];
    return `<blockquote
                class="tiktok-embed"
                cite="${safeUrl}"
                data-video-id="${videoId}"
                style="background:#FFF; border:0; border-radius:3px; box-shadow:0 0 1px 0 rgba(0,0,0,0.5),0 1px 10px 0 rgba(0,0,0,0.15); margin: 1px; width:100%; padding:0;"
              >
                <section>
                  <a
                    target="_blank"
                    rel="noopener noreferrer"
                    href="${safeUrl}"
                  > TikTok video ${videoId} </a>
                </section>
              </blockquote>`;
  }
}

export const embedTikTokLink = (quill: any, url: string) => {
  const editor = (quill.current as any).getEditor();
  const range = editor.getSelection(true);

  editor.insertText(range.index, "\n");
  editor.insertEmbed(range.index + 1, "tiktok", { url }, "user");
  editor.insertText(range.index + 2, "\n");
};

export default TikTokBlot;
