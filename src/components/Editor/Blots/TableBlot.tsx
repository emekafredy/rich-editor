import { Quill } from "react-quill";
import { ensureEmbedRemoveButton } from "../embedRemove";

const BlockEmbed = Quill.import("blots/block/embed");

const buildTableHtml = (rows: number, cols: number): string => {
  const body = Array.from({ length: rows }, (_, rowIndex) => {
    const cells = Array.from({ length: cols }, () =>
      rowIndex === 0 ? "<th><br></th>" : "<td><br></td>"
    ).join("");
    return `<tr>${cells}</tr>`;
  }).join("");

  return `<table>${body}</table>`;
};

const normalizeTableHtml = (html: string): string => {
  const wrapper = document.createElement("div");
  wrapper.innerHTML = html;
  const table = wrapper.querySelector("table");
  if (!table) return html;

  const firstRow = table.querySelector("tr");
  firstRow?.querySelectorAll("td").forEach((cell) => {
    const header = document.createElement("th");
    header.innerHTML = cell.innerHTML;
    cell.replaceWith(header);
  });

  table.removeAttribute("contenteditable");
  table.querySelectorAll("th, td").forEach((cell) => {
    cell.setAttribute("contenteditable", "true");
  });

  return table.outerHTML;
};

class TableBlot extends BlockEmbed {
  static blotName = "table";
  static tagName = "div";
  static className = "ql-table-embed";

  static create(value: { rows?: number; cols?: number; html?: string }) {
    const node = super.create() as HTMLElement;
    const html = normalizeTableHtml(
      value?.html || buildTableHtml(value?.rows || 3, value?.cols || 3)
    );

    node.setAttribute("contenteditable", "false");
    node.setAttribute("data-html", html);
    node.innerHTML = html;

    const table = node.querySelector("table");
    if (table) {
      const sync = () => {
        node.setAttribute("data-html", table.outerHTML);
        node.dispatchEvent(new Event("table-change", { bubbles: true }));
      };

      table.querySelectorAll("th, td").forEach((cell) => {
        const editableCell = cell as HTMLElement;
        editableCell.setAttribute("contenteditable", "true");

        editableCell.addEventListener("mousedown", (event) => {
          event.stopPropagation();
          node.dispatchEvent(new Event("table-focus", { bubbles: true }));
        });
        editableCell.addEventListener("focus", () => {
          node.dispatchEvent(new Event("table-focus", { bubbles: true }));
        });
        editableCell.addEventListener("input", () => {
          sync();
          node.dispatchEvent(
            new CustomEvent("table-caret", {
              bubbles: true,
              detail: { cell: editableCell },
            })
          );
        });
        editableCell.addEventListener("keydown", (event) => {
          event.stopPropagation();
        });
        editableCell.addEventListener("keyup", (event) => {
          event.stopPropagation();
        });
        editableCell.addEventListener("blur", () => {
          window.setTimeout(() => {
            if (!editableCell.isConnected) return;
            const active = document.activeElement;
            if (active && table.contains(active)) return;
            const selection = window.getSelection();
            if (selection?.anchorNode && table.contains(selection.anchorNode)) {
              return;
            }
            sync();
            node.dispatchEvent(new Event("table-blur", { bubbles: true }));
          }, 30);
        });
      });
    }

    ensureEmbedRemoveButton(node);
    return node;
  }

  static value(node: HTMLElement) {
    const table = node.querySelector("table");
    return {
      html: table?.outerHTML || node.getAttribute("data-html") || "",
    };
  }

  update() {
    // Cell edits are local DOM changes. Ignore them so Quill does not rebuild
    // the embed and drop the caret out of the active cell.
  }
}

export const insertTable = (quillRef: {
  current: { getEditor: () => any } | null;
}) => {
  const editor = quillRef.current?.getEditor();
  if (!editor) return;

  const range = editor.getSelection(true);
  editor.insertText(range.index, "\n");
  editor.insertEmbed(range.index + 1, "table", { rows: 3, cols: 3 }, "user");
  editor.insertText(range.index + 2, "\n");
};

export default TableBlot;
