import { Quill } from "react-quill";
import { escapeHtml } from "../../../utils";
import { ensureEmbedRemoveButton } from "../embedRemove";

const BaseBlock = Quill.import("blots/block/embed");

class TwitterBlot extends BaseBlock {
  static blotName = "twitter";
  static tagName = "div";
  static className = "ql-twitter-embed";

  static create(value: { url?: string }) {
    const node = super.create(value);
    const url = value?.url || "";

    node.setAttribute("data-url", url);
    node.setAttribute("contenteditable", "false");
    node.innerHTML = url
      ? `<blockquote class="twitter-tweet"><a href="${escapeHtml(
          url
        )}">${escapeHtml(url)}</a></blockquote>`
      : "";
    ensureEmbedRemoveButton(node);
    return node;
  }

  static value(domNode: HTMLElement) {
    return { url: domNode.getAttribute("data-url") || "" };
  }
}

export const embedTwitterLink = (quill: any, url: string) => {
  const editor = (quill.current as any).getEditor();
  const range = editor.getSelection(true);

  editor.insertText(range.index, "\n");
  editor.insertEmbed(range.index + 1, "twitter", { url }, "user");
  editor.insertText(range.index + 2, "\n");
};

export default TwitterBlot;
