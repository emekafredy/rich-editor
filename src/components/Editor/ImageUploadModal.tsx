import { FC } from "react";
import "react-quill/dist/quill.snow.css";
import { ImageUploadModalType } from "../../types/editor";
import { Modal } from "../Modal";

export const ImageUploadModal: FC<ImageUploadModalType> = ({
  imageUploadModalOpen,
  setImageUploadModalOpen,
  file,
  imageUrl,
  imageCaption,
  onFileChange,
  onImageUrlChange,
  onImageCaptionChange,
  handleEmbedImage,
  error,
}) => {
  return (
    <>
      {imageUploadModalOpen && (
        <Modal
          showModal={imageUploadModalOpen}
          setShowModal={setImageUploadModalOpen}
          disabled={!file && !imageUrl?.trim()}
          handleEmbed={handleEmbedImage}
        >
          <div className="mt-2 mb-3">
            <p className="font-bold text-md text-gray-900 dark:text-white"> Embed </p>
          </div>

          <p className="mb-6 text-sm font-light text-gray-600 dark:text-gray-400"> Upload Image </p>

          <label className="mb-2 block text-xs font-medium uppercase text-gray-600 dark:text-gray-400">
            file upload
          </label>
          <label className="mb-4 flex flex-col items-center justify-center rounded border border-dashed border-primary bg-gray-50 py-12 dark:bg-gray-900">
            <div className="flex flex-col items-center justify-center pt-7">
              <span className="m-auto cursor-pointer rounded border border-primary bg-white px-6 py-3 text-xs text-gray-900 hover:bg-green-100 dark:bg-gray-800 dark:text-white">
                {" "}
                Import image from Device{" "}
              </span>
              <input
                type="file"
                accept="image/png, image/jpeg"
                className="opacity-0"
                onChange={onFileChange}
              />
            </div>
            {file && (
              <div className="flex flex-wrap items-center justify-center gap-2 px-2">
                <span className="text-xs font-bold text-gray-900 dark:text-white">
                  Image Selected:
                </span>
                <span className="text-xs font-light text-gray-700 dark:text-gray-300">
                  {file.name}
                </span>
              </div>
            )}
          </label>

          <label className="mb-2 block text-xs font-medium uppercase text-gray-600 dark:text-gray-400">
            or image URL
          </label>
          <input
            type="url"
            value={imageUrl || ""}
            onChange={(e) => onImageUrlChange?.(e.target.value)}
            placeholder="https://example.com/image.png"
            className="mb-4 w-full rounded border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 dark:border-gray-600 dark:bg-gray-900 dark:text-white"
          />

          <label className="mb-2 block text-xs font-medium uppercase text-gray-600 dark:text-gray-400">
            caption
          </label>
          <input
            type="text"
            value={imageCaption || ""}
            onChange={(e) => onImageCaptionChange?.(e.target.value)}
            placeholder="Optional caption"
            className="mb-4 w-full rounded border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 dark:border-gray-600 dark:bg-gray-900 dark:text-white"
          />

          {error && (
            <p className="text-red-500 text-xs font-medium mb-2">{error}</p>
          )}
        </Modal>
      )}
    </>
  );
};
