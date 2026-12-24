import React, { useEffect, useMemo, useRef, useState } from "react";
import ReactQuill from "react-quill";

// components
import { EmbedOptionsMenu } from "./EmbedOptionsMenu";
import { hydrateSocialEmbeds } from "./hydrateSocialEmbeds";
import { ImageUploadModal } from "./ImageUploadModal";
import { registerEditorBlots } from "./registerBlots";
import { SocialMediaEmbedModal } from "./SocialMediaEmbedModal";
import { VideoEmbedModal } from "./VideoEmbedModal";

// hooks
import { useImageEmbed } from "../../hooks/use-image-embed.hook";
import { usePostEmbed } from "../../hooks/use-post-embed.hook";
import { useVideoEmbed } from "../../hooks/use-video-embed.hook";

// others
import "react-quill/dist/quill.snow.css";
import { formats, toolbarOptions } from "../../editor-tools";
import { RichTextEditorType } from "../../types/editor";
import { getWordsCount } from "../../utils";

registerEditorBlots();

const TEXT_LIMIT = 1000;

type EditorInstance = {
  getText: () => string;
  getContents: () => unknown;
  setContents: (delta: unknown, source?: string) => void;
  root: HTMLElement;
};

const RichTextEditor: React.FC<RichTextEditorType> = ({ value, onChange }) => {
  const quillRef = useRef<ReactQuill | null>(null);
  const lastValidDeltaRef = useRef<unknown>(null);
  const previousCountRef = useRef(0);
  const [showEmbedMenu, setShowEmbedMenu] = useState<boolean>(false);
  const [wordCount, setWordCount] = useState(0);

  const {
    errors,
    setErrors,
    videoUrl,
    setVideoUrl,
    videoProviders,
    handleEmbedVideo,
    selectedProvider,
    setSelectedProvider,
    videoEmbedModalOpen,
    setVideoEmbedModalOpen,
  } = useVideoEmbed(quillRef);

  const {
    imageFile,
    imageError,
    onFileChange,
    handleEmbedImage,
    imageUploadModalOpen,
    setImageUploadModalOpen,
    resetImageUpload,
  } = useImageEmbed(quillRef);

  const {
    postUrl,
    setPostUrl,
    handleEmbedPost,
    socialMediaProviders,
    selectedPostProvider,
    setSelectedPostProvider,
    socialMediaEmbedModalOpen,
    setSocialMediaEmbedModalOpen,
    errors: postErrors,
    setErrors: setPostErrors,
  } = usePostEmbed(quillRef);

  const modules = useMemo(
    () => ({
      toolbar: {
        container: toolbarOptions,
        handlers: {
          video: () => setVideoEmbedModalOpen(true),
          image: () => setImageUploadModalOpen(true),
        },
      },
    }),
    []
  );

  const limitReached = wordCount >= TEXT_LIMIT;

  const syncWordCount = (editor: EditorInstance) => {
    const count = getWordsCount(editor.getText());
    previousCountRef.current = count;
    lastValidDeltaRef.current = editor.getContents();
    setWordCount(count);
    return count;
  };

  useEffect(() => {
    const editor = quillRef.current?.getEditor() as EditorInstance | undefined;
    if (!editor) return;

    syncWordCount(editor);
    hydrateSocialEmbeds(editor.root);
  }, [value]);

  const handleEditorChange = (
    _content: string,
    _delta: unknown,
    source: string,
    editor: { getText: () => string; getHTML: () => string; getContents: () => unknown }
  ) => {
    const quill = quillRef.current?.getEditor() as EditorInstance | undefined;
    if (!quill) return;

    const count = getWordsCount(editor.getText());

    if (
      source === "user" &&
      count > TEXT_LIMIT &&
      count >= previousCountRef.current
    ) {
      if (lastValidDeltaRef.current) {
        quill.setContents(lastValidDeltaRef.current, "silent");
      }
      setWordCount(previousCountRef.current);
      return;
    }

    previousCountRef.current = count;
    lastValidDeltaRef.current = editor.getContents();
    setWordCount(count);
    onChange(editor.getHTML());
    hydrateSocialEmbeds(quill.root);
  };

  const handleImageModalOpen: React.Dispatch<React.SetStateAction<boolean>> = (
    next
  ) => {
    setImageUploadModalOpen((current) => {
      const open = typeof next === "function" ? next(current) : next;
      if (!open) resetImageUpload();
      return open;
    });
  };

  return (
    <div className="relative">
      <div
        className={`px-6 py-4 ${
          limitReached
            ? "border-2 border-red-300 dark:border-red-600 rounded-lg"
            : "border-0"
        }`}
      >
        <ReactQuill
          value={value}
          ref={quillRef}
          modules={modules}
          formats={formats}
          className="rich-text-editor"
          placeholder={"Start writing your content... ✨"}
          onChange={handleEditorChange}
        />

        {limitReached && (
          <div className="flex items-center gap-2 mt-2 text-red-600 dark:text-red-300 text-sm">
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                clipRule="evenodd"
              />
            </svg>
            Content limit reached
          </div>
        )}
      </div>

      <div className="bg-white dark:bg-gray-800 px-6 py-3 border-t border-gray-100 dark:border-gray-700">
        <p className="text-gray-600 dark:text-gray-400 text-sm text-right">
          <span
            className={`font-medium ${
              limitReached
                ? "text-red-600 dark:text-red-300"
                : "text-gray-900 dark:text-white"
            }`}
          >
            {wordCount}
          </span>
          /{TEXT_LIMIT} words
        </p>
      </div>

      <EmbedOptionsMenu
        showEmbedMenu={showEmbedMenu}
        setShowEmbedMenu={setShowEmbedMenu}
        setVideoEmbedModalOpen={setVideoEmbedModalOpen}
        setImageUploadModalOpen={handleImageModalOpen}
        setSocialMediaEmbedModalOpen={setSocialMediaEmbedModalOpen}
      />

      <VideoEmbedModal
        errors={errors}
        videoUrl={videoUrl}
        setErrors={setErrors}
        setVideoUrl={setVideoUrl}
        videoProviders={videoProviders}
        handleEmbedVideo={handleEmbedVideo}
        selectedProvider={selectedProvider}
        videoEmbedModalOpen={videoEmbedModalOpen}
        setSelectedProvider={setSelectedProvider}
        setVideoEmbedModalOpen={setVideoEmbedModalOpen}
      />

      <ImageUploadModal
        file={imageFile}
        error={imageError}
        onFileChange={onFileChange}
        handleEmbedImage={handleEmbedImage}
        imageUploadModalOpen={imageUploadModalOpen}
        setImageUploadModalOpen={handleImageModalOpen}
      />

      <SocialMediaEmbedModal
        postUrl={postUrl}
        errors={postErrors}
        setPostUrl={setPostUrl}
        setErrors={setPostErrors}
        handleEmbedPost={handleEmbedPost}
        selectedProvider={selectedPostProvider}
        socialMediaProviders={socialMediaProviders}
        setSelectedProvider={setSelectedPostProvider}
        socialMediaEmbedModalOpen={socialMediaEmbedModalOpen}
        setSocialMediaEmbedModalOpen={setSocialMediaEmbedModalOpen}
      />
    </div>
  );
};

export default RichTextEditor;
