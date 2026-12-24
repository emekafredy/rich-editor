import { Download, Upload, X } from "lucide-react";
import { FC, useRef, useState } from "react";

import { NOTES_IMPORT_TEMPLATE, parseNotesImportFile } from "../notes-import";
import { downloadFile } from "../utils";

type ImportNotesModalProps = {
  open: boolean;
  onClose: () => void;
  onImport: (notes: unknown[]) => Promise<number>;
};

export const ImportNotesModal: FC<ImportNotesModalProps> = ({
  open,
  onClose,
  onImport,
}) => {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const [importing, setImporting] = useState(false);

  if (!open) return null;

  const resetAndClose = () => {
    setFile(null);
    setErrors([]);
    setImporting(false);
    onClose();
  };

  const handleDownloadTemplate = () => {
    downloadFile(
      "notes-import-template.json",
      JSON.stringify(NOTES_IMPORT_TEMPLATE, null, 2),
      "application/json"
    );
  };

  const handleImport = async () => {
    if (!file) {
      setErrors(["Choose a JSON file to import."]);
      return;
    }

    setImporting(true);
    const parsed = await parseNotesImportFile(file);
    if (!parsed.ok) {
      setErrors(parsed.errors);
      setImporting(false);
      return;
    }

    try {
      await onImport(parsed.notes);
      resetAndClose();
    } catch (error) {
      setErrors([
        error instanceof Error ? error.message : "Could not import those notes.",
      ]);
      setImporting(false);
    }
  };

  return (
    <>
      <div
        className="modal"
        onClick={resetAndClose}
        role="button"
        tabIndex={-1}
      >
        <div>
          <div
            className="modal-content"
            onClick={(event) => event.stopPropagation()}
            role="dialog"
            aria-labelledby="import-notes-title"
            tabIndex={-1}
          >
            <button
              type="button"
              className="modal-close"
              onClick={resetAndClose}
              aria-label="Close"
            >
              <X size={18} />
            </button>

            <h2
              id="import-notes-title"
              className="pr-8 text-lg font-bold text-gray-900 dark:text-white"
            >
              Import notes
            </h2>
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
              Choose a JSON file that follows the notes format. You can download
              a template, fill it in, and import it here.
            </p>

            <button
              type="button"
              onClick={handleDownloadTemplate}
              className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-purple-600 hover:underline dark:text-purple-400"
            >
              <Download size={16} />
              Download JSON template
            </button>

            <label className="mt-5 flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-purple-400 bg-gray-50 px-4 py-10 dark:bg-gray-900">
              <Upload className="mb-3 text-purple-600 dark:text-purple-400" size={22} />
              <span className="text-sm font-semibold text-gray-800 dark:text-gray-100">
                {file ? file.name : "Select a JSON file"}
              </span>
              <span className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                The file should match the template format
              </span>
              <input
                ref={fileRef}
                type="file"
                accept="application/json,.json"
                className="hidden"
                onChange={(event) => {
                  const next = event.target.files?.[0] || null;
                  event.target.value = "";
                  setFile(next);
                  setErrors([]);
                }}
              />
            </label>

            {errors.length > 0 && (
              <div className="mt-4 rounded-lg border border-red-300 bg-red-50 px-3 py-3 dark:border-red-800 dark:bg-red-950">
                <p className="text-sm font-semibold text-red-700 dark:text-red-300">
                  Import failed
                </p>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-red-700 dark:text-red-300">
                  {errors.map((error) => (
                    <li key={error}>{error}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={resetAndClose}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 dark:border-gray-600 dark:text-gray-300"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleImport}
                disabled={importing}
                className="rounded-lg bg-purple-600 px-4 py-2 text-sm font-semibold text-white hover:bg-purple-700 disabled:opacity-60"
              >
                {importing ? "Importing..." : "Import notes"}
              </button>
            </div>
          </div>
        </div>
      </div>
      <div className="modal-overlay" />
    </>
  );
};
