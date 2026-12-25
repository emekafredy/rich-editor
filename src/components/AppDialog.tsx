import { X } from "lucide-react";
import { FC, FormEvent, ReactNode } from "react";

type AppDialogProps = {
  open: boolean;
  title: string;
  message?: string;
  children?: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  hideCancel?: boolean;
  danger?: boolean;
  onConfirm: () => void;
  onClose: () => void;
};

export const AppDialog: FC<AppDialogProps> = ({
  open,
  title,
  message,
  children,
  confirmLabel = "Continue",
  cancelLabel = "Cancel",
  hideCancel = false,
  danger = false,
  onConfirm,
  onClose,
}) => {
  if (!open) return null;

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    onConfirm();
  };

  return (
    <>
      <div className="modal" onClick={onClose} role="button" tabIndex={-1}>
        <div>
          <form
            className="modal-content"
            onClick={(event) => event.stopPropagation()}
            onSubmit={handleSubmit}
            role="dialog"
            aria-labelledby="app-dialog-title"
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
              id="app-dialog-title"
              className="pr-8 font-bold text-md text-gray-900 dark:text-white"
            >
              {title}
            </p>
            {message && (
              <p className="mt-3 text-sm leading-relaxed text-gray-600 dark:text-gray-300">
                {message}
              </p>
            )}
            {children}

            <div className="mt-6 flex flex-wrap justify-end gap-3">
              {!hideCancel && (
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 transition-colors duration-300 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-100 dark:hover:bg-gray-700"
                >
                  {cancelLabel}
                </button>
              )}
              <button
                type="submit"
                className={`rounded-lg px-4 py-2 text-sm font-semibold text-white transition-colors duration-300 ${
                  danger
                    ? "bg-red-600 hover:bg-red-700"
                    : "bg-purple-600 hover:bg-purple-700"
                }`}
              >
                {confirmLabel}
              </button>
            </div>
          </form>
        </div>
      </div>
      <div className="modal-overlay" />
    </>
  );
};
