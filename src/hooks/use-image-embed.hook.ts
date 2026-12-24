import { RefObject, useState } from "react";
import ReactQuill from "react-quill";
import { readFileAsDataUrl } from "../utils";

const MAX_IMAGE_SIZE_BYTES = 1_500_000;

export const useImageEmbed = (quillRef: RefObject<ReactQuill>) => {
  const [imageUploadModalOpen, setImageUploadModalOpen] =
    useState<boolean>(false);
  const [imageFile, setImageFile] = useState<File | undefined>();
  const [imageError, setImageError] = useState<string>("");

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList?.[0]) return;

    setImageFile(fileList[0]);
    setImageError("");
  };

  const resetImageUpload = () => {
    setImageFile(undefined);
    setImageError("");
  };

  const handleEmbedImage = async () => {
    const file = imageFile;

    if (!file) {
      setImageError("Please choose a PNG or JPEG image.");
      return;
    }

    if (!/^image\/(png|jpeg)$/.test(file.type)) {
      setImageError("Only PNG and JPEG images are supported.");
      return;
    }

    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      setImageError("Image must be 1.5 MB or smaller.");
      return;
    }

    try {
      const editor = quillRef.current?.getEditor();
      if (!editor) {
        setImageError("Editor is not ready. Please try again.");
        return;
      }
      const range = editor.getSelection(true);
      const dataUrl = await readFileAsDataUrl(file);

      editor.insertText(range.index, "\n");
      editor.insertEmbed(range.index + 1, "image", dataUrl);
      editor.insertText(range.index + 2, "\n");
      editor.setSelection(range.index + 3, 0);

      resetImageUpload();
      setImageUploadModalOpen(false);
    } catch (error) {
      console.error("Error embedding image:", error);
      setImageError("Could not read that image. Please try another file.");
    }
  };

  return {
    imageUploadModalOpen,
    setImageUploadModalOpen,
    imageFile,
    setImageFile,
    imageError,
    setImageError,
    onFileChange,
    handleEmbedImage,
    resetImageUpload,
  };
};
