import { Quill } from "react-quill";
import { escapeHtml } from "../../../utils";
import { ensureEmbedRemoveButton } from "../embedRemove";

class FacebookBlot extends Quill.import("blots/embed") {
  static blotName = "facebook";
  static tagName = "div";
  static className = "ql-facebook-embed";

  static create(value: { url?: string }) {
    const node = super.create(value);
    const url = value?.url || "";

    node.setAttribute("data-url", url);
    node.setAttribute("contenteditable", "false");
    node.innerHTML = this.getFacebookEmbed(url);
    ensureEmbedRemoveButton(node);
    return node;
  }

  static value(node: HTMLElement) {
    return { url: node.getAttribute("data-url") || "" };
  }

  static getFacebookEmbed(url: string) {
    if (!url) return "";

    const encodedUrl = encodeURIComponent(url);
    return `<iframe src="https://www.facebook.com/plugins/post.php?href=${encodedUrl}" width="100%" height="350" style="border:none;overflow:hidden" scrolling="no" frameborder="0" allowfullscreen="true" allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share" title="Facebook post"></iframe>
      <p><a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">View post on Facebook</a></p>`;
  }
}

export const embedFacebookLink = (quill: any, url: string) => {
  const editor = (quill.current as any).getEditor();
  const range = editor.getSelection(true);

  editor.insertText(range.index, "\n");
  editor.insertEmbed(range.index + 1, "facebook", { url }, "user");
  editor.insertText(range.index + 2, "\n");
};

export default FacebookBlot;
