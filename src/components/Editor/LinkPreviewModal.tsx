import { FC } from "react";
import { Input } from "../Forms";
import { Modal } from "../Modal";

type LinkPreviewModalProps = {
  open: boolean;
  url: string;
  error: string;
  loading: boolean;
  onUrlChange: (value: string) => void;
  onClose: () => void;
  onEmbed: () => void;
};

export const LinkPreviewModal: FC<LinkPreviewModalProps> = ({
  open,
  url,
  error,
  loading,
  onUrlChange,
  onClose,
  onEmbed,
}) => {
  if (!open) return null;

  return (
    <Modal
      showModal={open}
      setShowModal={(next) => {
        const value = typeof next === "function" ? next(open) : next;
        if (!value) onClose();
      }}
      disabled={!url.trim() || loading}
      handleEmbed={onEmbed}
    >
      <p className="font-bold text-md text-gray-900 dark:text-white">
        Link preview
      </p>
      <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
        Paste a URL to insert a preview card.
      </p>

      <Input
        formLabel="URL"
        inputType="url"
        value={url}
        setValue={onUrlChange}
        formTitle="link-preview"
        errors={error ? { "link-preview": error } : {}}
        setErrors={() => undefined}
      />
    </Modal>
  );
};
