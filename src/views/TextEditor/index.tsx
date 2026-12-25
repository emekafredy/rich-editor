import { Plus, Save } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";

import { suggestNoteMeta, NoteMetaSuggestion } from "../../ai/note-assist";
import { AppDialog } from "../../components/AppDialog";
import RichTextEditor from "../../components/Editor";
import { TitleTagSuggest } from "../../components/Editor/TitleTagSuggest";
import { Button } from "../../components/Forms";
import { TagInput } from "../../components/TagInput";
import { useNotes } from "../../context/NotesProvider";
import { downloadNoteDocx, downloadNotePdf } from "../../note-download";
import { getNoteTemplate } from "../../note-templates";
import {
  clearDraft,
  downloadFile,
  htmlToMarkdown,
  loadDraft,
  normalizeTags,
  saveDraft,
  stripHtml,
} from "../../utils";

import "./TextEditor.css";

export const QuillEditor = () => {
  const navigate = useNavigate();
  const { saveNote, getNote } = useNotes();
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const templateId = searchParams.get("template");

  const [title, setTitle] = useState<string>("");
  const [tags, setTags] = useState<string[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [richTextValue, setRichTextValue] = useState<string>("");
  const [draftStatus, setDraftStatus] = useState<string>("");
  const [draftRestored, setDraftRestored] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [suggestingMeta, setSuggestingMeta] = useState(false);
  const [metaError, setMetaError] = useState("");
  const [metaSuggestion, setMetaSuggestion] =
    useState<NoteMetaSuggestion | null>(null);
  const [leaveAction, setLeaveAction] = useState<"back" | "create" | null>(null);
  const [notice, setNotice] = useState("");
  const savedSnapshotRef = useRef({ title: "", content: "", tags: [] as string[] });
  const autosaveTimerRef = useRef<number | null>(null);
  const metaAbortRef = useRef<AbortController | null>(null);

  const isDirty =
    title !== savedSnapshotRef.current.title ||
    richTextValue !== savedSnapshotRef.current.content ||
    tags.join("\0") !== savedSnapshotRef.current.tags.join("\0");
  const saveNoteRef = useRef(saveNote);
  saveNoteRef.current = saveNote;

  useEffect(() => {
    if (id) {
      loadNoteForEditing();
      return;
    }

    const template = getNoteTemplate(templateId);
    if (template) {
      setTitle(template.title);
      setRichTextValue(template.content);
      setTags(template.tags);
      setDraftRestored(false);
      setDraftStatus("");
      return;
    }

    const draft = loadDraft();
    if (draft && (draft.title || draft.content || draft.tags?.length)) {
      setTitle(draft.title);
      setRichTextValue(draft.content);
      setTags(normalizeTags(draft.tags));
      setDraftRestored(true);
      setDraftStatus("Draft restored");
    }
  }, [id, templateId]);

  useEffect(() => {
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      if (!isDirty) return;
      event.preventDefault();
      event.returnValue = "";
    };

    const onNewNote = (event: Event) => {
      if (!isDirty) return;
      event.preventDefault();
      setLeaveAction("create");
    };

    window.addEventListener("beforeunload", onBeforeUnload);
    window.addEventListener("app-new-note", onNewNote);
    return () => {
      window.removeEventListener("beforeunload", onBeforeUnload);
      window.removeEventListener("app-new-note", onNewNote);
    };
  }, [isDirty]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "s") {
        event.preventDefault();
        handleSaveNote();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  useEffect(() => {
    if (!isDirty) return;

    if (autosaveTimerRef.current) {
      window.clearTimeout(autosaveTimerRef.current);
    }

    setDraftStatus("Saving draft...");
    autosaveTimerRef.current = window.setTimeout(async () => {
      try {
        saveDraft({ title, content: richTextValue, tags }, id);

        if (id && isEditing && richTextValue.trim() !== "") {
          await saveNoteRef.current({
            id,
            title: title.trim() || "Untitled",
            content: richTextValue,
            tags,
          });
          savedSnapshotRef.current = {
            title: title.trim() || "Untitled",
            content: richTextValue,
            tags,
          };
          setDraftStatus("Autosaved");
          return;
        }

        setDraftStatus("Draft saved");
      } catch (error) {
        console.error("Error autosaving note:", error);
        setDraftStatus("Could not autosave");
      }
    }, 1000);

    return () => {
      if (autosaveTimerRef.current) {
        window.clearTimeout(autosaveTimerRef.current);
      }
    };
  }, [title, richTextValue, tags, id, isEditing, isDirty]);

  const loadNoteForEditing = async (): Promise<void> => {
    try {
      setLoading(true);
      const note = await getNote(id!);
      if (note) {
        const draft = loadDraft(id);
        const useDraft =
          draft &&
          new Date(draft.updatedAt).getTime() > new Date(note.updatedAt).getTime();

        const nextTitle = useDraft ? draft.title : note.title;
        const nextContent = useDraft ? draft.content : note.content;
        const nextTags = useDraft
          ? normalizeTags(draft.tags ?? note.tags)
          : note.tags;

        setTitle(nextTitle);
        setRichTextValue(nextContent);
        setTags(nextTags);
        savedSnapshotRef.current = {
          title: note.title,
          content: note.content,
          tags: note.tags,
        };
        setIsEditing(true);
        setDraftRestored(Boolean(useDraft));
        if (useDraft) setDraftStatus("Draft restored");
      }
    } catch (error) {
      console.error("Error loading note for editing:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveNote = async (): Promise<void> => {
    if (richTextValue.trim() === "") return;

    try {
      setLoading(true);
      const noteData = {
        id: isEditing ? id : undefined,
        title: title.trim() || "Untitled",
        content: richTextValue,
        tags,
      };

      const savedNote = await saveNote(noteData);
      clearDraft(id);
      if (!id) clearDraft();
      savedSnapshotRef.current = {
        title: savedNote.title,
        content: savedNote.content,
        tags: savedNote.tags,
      };
      navigate(`/note/${savedNote.id}`);
    } catch (error) {
      console.error("Error saving note:", error);
      setNotice(
        error instanceof Error
          ? error.message
          : "Failed to save note. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    if (isDirty) {
      setLeaveAction("back");
      return;
    }
    navigate(-1);
  };

  const confirmLeave = () => {
    const action = leaveAction;
    setLeaveAction(null);
    if (action === "create") {
      navigate("/create");
      return;
    }
    navigate(-1);
  };

  const discardDraft = () => {
    clearDraft(id);
    if (!id) {
      setTitle("");
      setRichTextValue("");
      setTags([]);
    } else {
      setTitle(savedSnapshotRef.current.title);
      setRichTextValue(savedSnapshotRef.current.content);
      setTags(savedSnapshotRef.current.tags);
    }
    setDraftRestored(false);
    setDraftStatus("");
  };

  const exportHtml = () => {
    const safeTitle = title.trim() || "Untitled";
    downloadFile(
      `${safeTitle}.html`,
      `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${safeTitle}</title></head><body><h1>${safeTitle}</h1>${richTextValue}</body></html>`,
      "text/html"
    );
  };

  const exportMarkdown = () => {
    const safeTitle = title.trim() || "Untitled";
    downloadFile(
      `${safeTitle}.md`,
      `# ${safeTitle}\n\n${htmlToMarkdown(richTextValue)}`,
      "text/markdown"
    );
  };

  const copyHtml = async () => {
    await navigator.clipboard.writeText(richTextValue);
    setDraftStatus("HTML copied");
  };

  const copyMarkdown = async () => {
    await navigator.clipboard.writeText(htmlToMarkdown(richTextValue));
    setDraftStatus("Markdown copied");
  };

  const printNote = () => {
    window.print();
  };

  const exportPdf = async () => {
    setExportOpen(false);
    try {
      setDraftStatus("Preparing PDF...");
      await downloadNotePdf({ title, content: richTextValue });
      setDraftStatus("PDF downloaded");
    } catch (error) {
      console.error("Error downloading PDF:", error);
      setDraftStatus("Could not download PDF");
      setNotice("Could not download this note as PDF. Please try again.");
    }
  };

  const exportDocx = async () => {
    setExportOpen(false);
    try {
      setDraftStatus("Preparing Word file...");
      await downloadNoteDocx({ title, content: richTextValue });
      setDraftStatus("Word file downloaded");
    } catch (error) {
      console.error("Error downloading Word file:", error);
      setDraftStatus("Could not download Word file");
      setNotice("Could not download this note as Word. Please try again.");
    }
  };

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    setTitle(e.target.value);
  };

  const untitled = !title.trim() || title.trim().toLowerCase() === "untitled";

  const handleSuggestMeta = async () => {
    const text = [title.trim(), stripHtml(richTextValue)]
      .filter(Boolean)
      .join("\n\n");
    if (!stripHtml(richTextValue)) {
      setMetaError("Write some note text before asking for a title and tags.");
      return;
    }

    metaAbortRef.current?.abort();
    const controller = new AbortController();
    metaAbortRef.current = controller;
    setSuggestingMeta(true);
    setMetaError("");
    setMetaSuggestion(null);

    try {
      setMetaSuggestion(await suggestNoteMeta(text, controller.signal));
    } catch (error) {
      if (controller.signal.aborted) return;
      setMetaError(
        error instanceof Error
          ? error.message
          : "Could not suggest a title and tags."
      );
    } finally {
      if (metaAbortRef.current === controller) {
        setSuggestingMeta(false);
      }
    }
  };

  const applySuggestedTitle = () => {
    if (!metaSuggestion) return;
    setTitle(metaSuggestion.title);
  };

  const applySuggestedTags = () => {
    if (!metaSuggestion) return;
    setTags(normalizeTags([...tags, ...metaSuggestion.tags]));
  };

  if (loading && isEditing && !richTextValue) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pt-24 px-6 mt-8 mb-20">
        <div className="max-w-6xl mx-auto text-center">
          <div className="animate-pulse text-purple-600 dark:text-purple-400">
            Loading note...
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 dark:bg-gray-900 pt-24 px-6 transition-colors duration-300 mt-8 mb-20 editor-page">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-purple-600 to-blue-500 bg-clip-text text-transparent dark:from-purple-400 dark:to-blue-300">
              {isEditing ? "Edit Note" : "New Note"}
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              {isEditing
                ? "Update your note content"
                : "Write your thoughts and embed rich content"}
            </p>
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {draftStatus || (isDirty ? "Unsaved changes" : "All changes saved")}
          </p>
        </div>

        {draftRestored && (
          <div className="mb-4 flex items-center justify-between rounded-lg border border-purple-200 bg-purple-50 px-4 py-3 text-sm text-purple-800 dark:border-purple-800 dark:bg-purple-950 dark:text-purple-200">
            <span>Restored an unsaved draft.</span>
            <button type="button" onClick={discardDraft} className="font-semibold">
              Discard draft
            </button>
          </div>
        )}

        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden transition-all duration-300 hover:shadow-xl">
          <div className="px-6 pt-6 pb-4">
            <input
              type="text"
              value={title}
              autoFocus={!isEditing}
              onChange={handleTitleChange}
              placeholder="Add note title..."
              className="w-full text-2xl sm:text-3xl font-bold bg-transparent border-0 focus:outline-none focus:ring-0 placeholder-gray-400 dark:placeholder-gray-500 text-gray-900 dark:text-white transition-colors duration-200"
            />
            <div className="mt-4">
              <TagInput tags={tags} onChange={setTags} />
            </div>
            <TitleTagSuggest
              loading={suggestingMeta}
              error={metaError}
              suggestion={metaSuggestion}
              untitled={untitled}
              disabled={!stripHtml(richTextValue)}
              onSuggest={handleSuggestMeta}
              onAcceptTitle={() => {
                applySuggestedTitle();
                setMetaSuggestion(null);
              }}
              onAcceptTags={() => {
                applySuggestedTags();
                setMetaSuggestion(null);
              }}
              onAcceptAll={() => {
                applySuggestedTitle();
                applySuggestedTags();
                setMetaSuggestion(null);
              }}
              onDiscard={() => {
                setMetaSuggestion(null);
                setMetaError("");
              }}
            />
          </div>

          <div className="editor-container">
            <RichTextEditor value={richTextValue} onChange={setRichTextValue} />
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative">
            <button
              type="button"
              className="editor-tool-btn"
              onClick={() => setExportOpen((open) => !open)}
            >
              Export
            </button>
            {exportOpen && (
              <div className="absolute left-0 z-20 mt-2 w-52 rounded-lg border border-gray-200 bg-white p-2 shadow-lg dark:border-gray-700 dark:bg-gray-800">
                <button type="button" className="export-item" onClick={copyHtml}>
                  Copy HTML
                </button>
                <button type="button" className="export-item" onClick={copyMarkdown}>
                  Copy Markdown
                </button>
                <button type="button" className="export-item" onClick={exportHtml}>
                  Download HTML
                </button>
                <button type="button" className="export-item" onClick={exportMarkdown}>
                  Download Markdown
                </button>
                <button type="button" className="export-item" onClick={exportPdf}>
                  Download PDF
                </button>
                <button type="button" className="export-item" onClick={exportDocx}>
                  Download Word
                </button>
                <button type="button" className="export-item" onClick={printNote}>
                  Print / PDF
                </button>
              </div>
            )}
          </div>

          <div className="flex justify-end gap-4">
            <Button
              size="medium"
              content="Cancel"
              btnClass="transparent"
              handleClick={handleCancel}
            />

            <Button
              size="medium"
              btnClass="purple"
              content={
                <div className="flex items-center gap-2">
                  {isEditing ? (
                    <Save className="w-4 h-4" />
                  ) : (
                    <Plus className="w-4 h-4" />
                  )}
                  {isEditing ? "Update Note" : "Save Note"}
                </div>
              }
              handleClick={handleSaveNote}
              disabled={richTextValue.trim() === "" || loading}
            />
          </div>
        </div>
      </div>

      <AppDialog
        open={Boolean(leaveAction)}
        title="Leave this note?"
        message="You have unsaved changes. Leave anyway?"
        confirmLabel="Leave"
        cancelLabel="Stay"
        onClose={() => setLeaveAction(null)}
        onConfirm={confirmLeave}
      />
      <AppDialog
        open={Boolean(notice)}
        title="Something went wrong"
        message={notice}
        confirmLabel="OK"
        hideCancel
        onClose={() => setNotice("")}
        onConfirm={() => setNotice("")}
      />
    </div>
  );
};
