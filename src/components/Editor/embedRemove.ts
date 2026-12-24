export const EMBED_BLOCK_SELECTOR = [
  ".ql-table-embed",
  ".ql-link-preview",
  ".ql-facebook-embed",
  ".ql-twitter-embed",
  ".ql-instagram-embed",
  ".ql-tiktok-embed",
].join(", ");

export const ensureEmbedRemoveButton = (node: HTMLElement) => {
  if (node.querySelector(":scope > .ql-embed-remove")) return;

  const button = document.createElement("button");
  button.type = "button";
  button.className = "ql-embed-remove";
  button.setAttribute("contenteditable", "false");
  button.setAttribute("aria-label", "Remove");
  button.title = "Remove";
  button.innerHTML =
    '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path fill="currentColor" d="M18.3 5.71 12 12.01 5.7 5.7 4.29 7.11 10.59 13.4 4.29 19.7 5.7 21.11 12 14.82 18.3 21.11 19.71 19.7 13.41 13.4 19.71 7.11z"/></svg>';

  button.addEventListener("mousedown", (event) => {
    event.preventDefault();
    event.stopPropagation();
  });

  node.appendChild(button);
};

export const hydrateEmbedRemoveButtons = (root: ParentNode = document) => {
  root.querySelectorAll(EMBED_BLOCK_SELECTOR).forEach((node) => {
    ensureEmbedRemoveButton(node as HTMLElement);
  });
};
