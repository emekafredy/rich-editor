import { X } from "lucide-react";
import { FC } from "react";
import { ModalType } from "../types/modal";
import { Button } from "./Forms";

export const Modal: FC<ModalType> = ({
  children,
  setShowModal,
  disabled,
  handleEmbed,
}) => {
  const onModalClick = (e: React.MouseEvent) => {
    e.stopPropagation();
  };

  const onOverlayClick = (e: React.MouseEvent) => {
    setShowModal(false);
    e.stopPropagation();
  };

  return (
    <>
      <div
        className="modal"
        onClick={onOverlayClick}
        role="button"
        tabIndex={-1}
      >
        <div>
          <div
            className="modal-content"
            onClick={onModalClick}
            role="button"
            tabIndex={-2}
          >
            <button
              type="button"
              className="modal-close"
              onClick={() => setShowModal(false)}
              aria-label="Close"
            >
              <X size={18} />
            </button>
            {children}

            <div className="mt-2">
              <Button
                content="Embed"
                size="small"
                btnClass="primary"
                handleClick={() => handleEmbed()}
                disabled={disabled}
              />

              <Button
                content="Cancel"
                size="small"
                btnClass="secondary"
                handleClick={() => setShowModal(false)}
                bordered
              />
            </div>
          </div>
        </div>
      </div>
      <div className="modal-overlay" />
    </>
  );
};
