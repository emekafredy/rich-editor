import { X } from "lucide-react";
import { FC, FormEvent, useEffect, useState } from "react";

import { createNotePdfBlob } from "../note-download";
import {
  buildShareMailto,
  defaultShareBody,
  invalidShareEmails,
  parseShareEmails,
} from "../note-share";
import { downloadBlob, safeNoteFilename } from "../utils";

type ShareNoteModalProps = {
  open: boolean;
  title: string;
  content: string;
  onClose: () => void;
};

export const ShareNoteModal: FC<ShareNoteModalProps> = ({
  open,
  title,
  content,
  onClose,
}) => {
  const filename = `${safeNoteFilename(title)}.pdf`;
  const [emails, setEmails] = useState("");
  const [body, setBody] = useState(defaultShareBody(title, filename));
  const [error, setError] = useState("");
  const [sharing, setSharing] = useState(false);

  useEffect(() => {
    if (!open) return;
    setEmails("");
    setBody(defaultShareBody(title, `${safeNoteFilename(title)}.pdf`));
    setError("");
    setSharing(false);
  }, [open, title]);

  if (!open) return null;

  const handleShare = async (event: FormEvent) => {
    event.preventDefault();
    const recipients = parseShareEmails(emails);

    if (!recipients.length) {
      setError("Add at least one email address.");
      return;
    }

    const invalid = invalidShareEmails(recipients);
    if (invalid.length) {
      setError(`Check these email addresses: ${invalid.join(", ")}`);
      return;
    }

    setSharing(true);
    setError("");

    try {
      const blob = await createNotePdfBlob({ title, content });
      downloadBlob(filename, blob);
      const mailLink = document.createElement("a");
      mailLink.href = buildShareMailto({
        emails: recipients,
        subject: title.trim() || "Untitled",
        body,
      });
      document.body.appendChild(mailLink);
      mailLink.click();
      mailLink.remove();
      onClose();
    } catch {
      setError("Could not prepare the PDF. Please try again.");
      setSharing(false);
    }
  };

  return (
    <>
      <div className="modal" onClick={onClose} role="button" tabIndex={-1}>
        <div>
          <form
            className="modal-content"
            onClick={(event) => event.stopPropagation()}
            onSubmit={handleShare}
            role="dialog"
            aria-labelledby="share-note-title"
            tabIndex={-1}
          >
            <button
              type="button"
              className="modal-close"
              onClick={onClose}
              aria-label="Close"
            >
              <X size={18} />
            </button>

            <p
              id="share-note-title"
              className="pr-8 font-bold text-md text-gray-900 dark:text-white"
            >
              Share note
            </p>
            <p className="mt-2 text-sm leading-relaxed text-gray-600 dark:text-gray-300">
              Add the email addresses, then edit the message if you want. Share
              downloads the PDF and opens your email app. Attach the downloaded PDF to the email.
            </p>

            <label className="mt-4 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Emails
              <input
                type="text"
                value={emails}
                onChange={(event) => {
                  setEmails(event.target.value);
                  setError("");
                }}
                placeholder="name@example.com, other@example.com"
                className="mt-2 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-purple-500 dark:border-gray-600 dark:bg-gray-900 dark:text-white"
              />
            </label>

            <label className="mt-4 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Message
              <textarea
                value={body}
                onChange={(event) => setBody(event.target.value)}
                rows={7}
                className="mt-2 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-purple-500 dark:border-gray-600 dark:bg-gray-900 dark:text-white"
              />
            </label>

            {error && (
              <p className="mt-3 text-sm text-red-600 dark:text-red-300">{error}</p>
            )}

            <div className="mt-6 flex flex-wrap justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 transition-colors duration-300 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-100 dark:hover:bg-gray-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={sharing}
                className="rounded-lg bg-purple-600 px-4 py-2 text-sm font-semibold text-white transition-colors duration-300 hover:bg-purple-700 disabled:opacity-60"
              >
                {sharing ? "Preparing..." : "Share"}
              </button>
            </div>
          </form>
        </div>
      </div>
      <div className="modal-overlay" />
    </>
  );
};
