import { Quill } from "react-quill";

const BaseImage = Quill.import("formats/image");

class ImageBlot extends BaseImage {
  static formats(domNode: HTMLElement) {
    const formats = super.formats(domNode) || {};

    if (domNode.getAttribute("width")) {
      formats.width = domNode.getAttribute("width");
    }
    if (domNode.getAttribute("alt")) {
      formats.alt = domNode.getAttribute("alt");
    }

    return formats;
  }

  format(name: string, value: string) {
    if (name === "width" || name === "alt") {
      if (value) {
        this.domNode.setAttribute(name, value);
      } else {
        this.domNode.removeAttribute(name);
      }
      return;
    }

    super.format(name, value);
  }
}

export default ImageBlot;
