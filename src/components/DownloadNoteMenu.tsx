import { ChevronDown, Download } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { downloadNoteDocx, downloadNotePdf } from "../note-download";
import { AppDialog } from "./AppDialog";

type DownloadNoteMenuProps = {
  title: string;
  content: string;
  buttonClassName?: string;
  menuClassName?: string;
  label?: string;
};

export const DownloadNoteMenu: React.FC<DownloadNoteMenuProps> = ({
  title,
  content,
  buttonClassName = "px-4 py-2 bg-transparent rounded-lg font-semibold transition-all duration-300 flex items-center gap-2",
  menuClassName = "absolute right-0 z-20 mt-2 w-44 rounded-lg border border-gray-300 bg-white p-2 shadow-lg dark:border-gray-700 dark:bg-gray-800",
  label = "Download",
}) => {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState<"pdf" | "docx" | null>(null);
  const [notice, setNotice] = useState("");
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (event: MouseEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    window.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const handleDownload = async (format: "pdf" | "docx") => {
    setOpen(false);
    setBusy(format);

    try {
      if (format === "pdf") {
        await downloadNotePdf({ title, content });
      } else {
        await downloadNoteDocx({ title, content });
      }
    } catch (error) {
      console.error("Error downloading note:", error);
      setNotice("Could not download this note. Please try again.");
    } finally {
      setBusy(null);
    }
  };

  return (
    <>
    <div className="relative" ref={menuRef}>
      <button
        type="button"
        className={buttonClassName}
        onClick={() => setOpen((value) => !value)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={label}
        disabled={Boolean(busy)}
      >
        <Download size={16} className="text-purple-600" />
        <span className="text-sm text-gray-700 dark:text-gray-100">
          {busy ? "Preparing..." : label}
        </span>
        <ChevronDown size={16} className="text-gray-500" />
      </button>
      {open && (
        <div className={menuClassName} role="menu">
          <button
            type="button"
            role="menuitem"
            className="flex w-full items-center rounded px-3 py-2 text-left text-sm text-gray-700 hover:bg-purple-50 dark:text-gray-100 dark:hover:bg-gray-700"
            onClick={() => handleDownload("pdf")}
          >
            Download PDF
          </button>
          <button
            type="button"
            role="menuitem"
            className="flex w-full items-center rounded px-3 py-2 text-left text-sm text-gray-700 hover:bg-purple-50 dark:text-gray-100 dark:hover:bg-gray-700"
            onClick={() => handleDownload("docx")}
          >
            Download Word
          </button>
        </div>
      )}
    </div>
    <AppDialog
      open={Boolean(notice)}
      title="Download failed"
      message={notice}
      confirmLabel="OK"
      hideCancel
      onClose={() => setNotice("")}
      onConfirm={() => setNotice("")}
    />
    </>
  );
};
