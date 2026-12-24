import { RefObject, useState } from "react";
import ReactQuill from "react-quill";
import {
  isSupportedImageFile,
  isValidImageUrl,
  readFileAsDataUrl,
} from "../utils";

const MAX_IMAGE_SIZE_BYTES = 1_500_000;

export const useImageEmbed = (quillRef: RefObject<ReactQuill>) => {
  const [imageUploadModalOpen, setImageUploadModalOpen] =
    useState<boolean>(false);
  const [imageFile, setImageFile] = useState<File | undefined>();
  const [imageUrl, setImageUrl] = useState<string>("");
  const [imageCaption, setImageCaption] = useState<string>("");
  const [imageError, setImageError] = useState<string>("");

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList?.[0]) return;

    setImageFile(fileList[0]);
    setImageError("");
  };

  const resetImageUpload = () => {
    setImageFile(undefined);
    setImageUrl("");
    setImageCaption("");
    setImageError("");
  };

  const insertImage = (src: string, caption = "") => {
    const editor = quillRef.current?.getEditor();
    if (!editor) {
      throw new Error("Editor is not ready. Please try again.");
    }

    const range = editor.getSelection(true);
    editor.insertText(range.index, "\n");
    editor.insertEmbed(range.index + 1, "image", src);
    if (caption) {
      editor.formatText(range.index + 1, 1, "alt", caption);
      editor.insertText(range.index + 2, caption, { italic: true }, "user");
      editor.insertText(range.index + 2 + caption.length, "\n", "user");
      editor.setSelection(range.index + 3 + caption.length, 0);
      return;
    }
    editor.insertText(range.index + 2, "\n");
    editor.setSelection(range.index + 3, 0);
  };

  const insertImageFile = async (file: File) => {
    if (!isSupportedImageFile(file)) {
      throw new Error("Only PNG and JPEG images are supported.");
    }
    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      throw new Error("Image must be 1.5 MB or smaller.");
    }

    const dataUrl = await readFileAsDataUrl(file);
    insertImage(dataUrl);
  };

  const handleEmbedImage = async () => {
    try {
      if (imageFile) {
        if (!isSupportedImageFile(imageFile)) {
          setImageError("Only PNG and JPEG images are supported.");
          return;
        }
        if (imageFile.size > MAX_IMAGE_SIZE_BYTES) {
          setImageError("Image must be 1.5 MB or smaller.");
          return;
        }

        const dataUrl = await readFileAsDataUrl(imageFile);
        insertImage(dataUrl, imageCaption.trim());
      } else if (imageUrl.trim()) {
        if (!isValidImageUrl(imageUrl.trim())) {
          setImageError("Enter a valid http(s) image URL.");
          return;
        }
        insertImage(imageUrl.trim(), imageCaption.trim());
      } else {
        setImageError("Choose a PNG/JPEG file or paste an image URL.");
        return;
      }

      resetImageUpload();
      setImageUploadModalOpen(false);
    } catch (error) {
      console.error("Error embedding image:", error);
      setImageError(
        error instanceof Error
          ? error.message
          : "Could not read that image. Please try another file."
      );
    }
  };

  return {
    imageUploadModalOpen,
    setImageUploadModalOpen,
    imageFile,
    setImageFile,
    imageUrl,
    setImageUrl,
    imageCaption,
    setImageCaption,
    imageError,
    setImageError,
    onFileChange,
    handleEmbedImage,
    insertImageFile,
    resetImageUpload,
  };
};
