import { ArrowLeft, Copy, Edit3, Pin, RotateCcw, Share2, Trash2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
  actionsToChecklistHtml,
  askThisNote,
  extractNoteActions,
  NoteAssistAction,
  NoteSummary,
  summarizeNote,
} from "../../ai/note-assist";
import { AppDialog } from "../../components/AppDialog";
import { DownloadNoteMenu } from "../../components/DownloadNoteMenu";
import { ShareNoteModal } from "../../components/ShareNoteModal";
import { hydrateSocialEmbeds } from "../../components/Editor/hydrateSocialEmbeds";
import { registerEditorBlots } from "../../components/Editor/registerBlots";
import { NoteAiPanel } from "../../components/Note/NoteAiPanel";
import { TagInput } from "../../components/TagInput";
import { useNotes } from "../../context/NotesProvider";
import { Note } from "../../types/note";
import { formatHumanDate, getWordsCount, stripHtml } from "../../utils";

const TEXT_LIMIT = 1000;

registerEditorBlots();

export const NoteDetailsPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const {
    getNote,
    saveNote,
    deleteNote,
    restoreNote,
    permanentlyDeleteNote,
    duplicateNote,
    togglePin,
    updateNoteTags,
  } = useNotes();

  const [note, setNote] = useState<Note | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiAction, setAiAction] = useState<NoteAssistAction | null>(null);
  const [aiError, setAiError] = useState("");
  const [summary, setSummary] = useState<NoteSummary | null>(null);
  const [actions, setActions] = useState<string[] | null>(null);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [notice, setNotice] = useState("");
  const [shareOpen, setShareOpen] = useState(false);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const aiAbortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    loadNote();
    setSummary(null);
    setActions(null);
    setQuestion("");
    setAnswer("");
    setAiError("");
    aiAbortRef.current?.abort();
  }, [id]);

  useEffect(() => {
    if (!note || !contentRef.current) return;
    hydrateSocialEmbeds(contentRef.current);
  }, [note]);

  const loadNote = async (): Promise<void> => {
    try {
      setLoading(true);
      if (id) {
        const loadedNote = await getNote(id);
        setNote(loadedNote);
      }
    } catch (error) {
      console.error("Error loading note:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (): Promise<void> => {
    if (!note) return;

    try {
      if (note.deletedAt) {
        await permanentlyDeleteNote(note.id);
      } else {
        await deleteNote(note.id);
      }
      navigate("/notes");
    } catch (error) {
      console.error("Error deleting note:", error);
      setNotice("Failed to delete note. Please try again.");
    }
  };

  const handleRestore = async (): Promise<void> => {
    if (!note) return;
    await restoreNote(note.id);
    const restored = await getNote(note.id);
    setNote(restored);
  };

  const handleDuplicate = async (): Promise<void> => {
    if (!note) return;
    const copy = await duplicateNote(note.id);
    navigate(`/note/${copy.id}`);
  };

  const handleTogglePin = async (): Promise<void> => {
    if (!note || note.deletedAt) return;
    await togglePin(note.id);
    setNote({ ...note, pinned: !note.pinned });
  };

  const handleTagsChange = async (tags: string[]): Promise<void> => {
    if (!note || note.deletedAt) return;
    await updateNoteTags(note.id, tags);
    setNote({ ...note, tags });
  };

  const getNoteText = () => {
    if (!note) return "";
    return [note.title, stripHtml(note.content)].filter(Boolean).join("\n\n");
  };

  const runNoteAi = async (action: NoteAssistAction, nextQuestion?: string) => {
    const text = getNoteText();
    if (!text) {
      setAiError("Add some note text before using AI.");
      return;
    }

    const asked = (nextQuestion ?? question).trim();
    if (action === "ask" && !asked) {
      setAiError("Ask a question about this note.");
      return;
    }

    aiAbortRef.current?.abort();
    const controller = new AbortController();
    aiAbortRef.current = controller;
    setAiLoading(true);
    setAiAction(action);
    setAiError("");
    setSummary(null);
    setActions(null);
    setAnswer("");
    if (nextQuestion) setQuestion(nextQuestion);

    try {
      if (action === "summarize") {
        setSummary(await summarizeNote(text, controller.signal));
      } else if (action === "extract-actions") {
        setActions(await extractNoteActions(text, controller.signal));
      } else if (action === "ask") {
        setAnswer(await askThisNote(text, asked, controller.signal));
      }
    } catch (error) {
      if (controller.signal.aborted) return;
      setAiError(
        error instanceof Error ? error.message : "Note AI failed. Try again."
      );
    } finally {
      if (aiAbortRef.current === controller) {
        setAiLoading(false);
        setAiAction(null);
      }
    }
  };

  const handleAddActions = async () => {
    if (!note || note.deletedAt || !actions?.length) return;

    const nextContent = `${note.content}${actionsToChecklistHtml(actions)}`;
    if (getWordsCount(stripHtml(nextContent)) > TEXT_LIMIT) {
      setAiError("Adding these actions would go over the 1,000-word limit.");
      return;
    }

    try {
      const saved = await saveNote({ id: note.id, content: nextContent });
      setNote(saved);
      setActions(null);
    } catch (error) {
      setAiError(
        error instanceof Error
          ? error.message
          : "Could not add the checklist to this note."
      );
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pt-24 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <div className="animate-pulse text-purple-600 dark:text-purple-400">
            Loading note...
          </div>
        </div>
      </div>
    );
  }

  if (!note) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pt-24 px-6 mt-8 mb-20">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-200 mb-4">
            Note not found
          </h2>
          <button
            onClick={() => navigate("/notes")}
            className="px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-semibold transition-all duration-300"
          >
            Back to Notes
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pt-24 px-6 transition-colors duration-300 mt-8 mb-20">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6 flex items-center justify-between">
          <button
            onClick={() => navigate("/notes")}
            className="flex items-center gap-2 text-purple-600 dark:text-purple-400 hover:text-purple-700 dark:hover:text-purple-300 transition-colors duration-300"
          >
            <ArrowLeft size={20} />
            Back to Notes
          </button>
        </div>

        {note.deletedAt && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-200">
            This note is in the trash. Restore it to edit, or delete it forever.
          </div>
        )}

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8 overflow-hidden transition-colors duration-300">
          <div className="mb-4 flex items-start justify-between gap-3">
            <h1 className="text-4xl font-bold text-gray-800 dark:text-gray-400 break-words">
              {note.title || "Untitled"}
            </h1>
            {note.pinned && !note.deletedAt && (
              <Pin
                size={20}
                className="mt-2 shrink-0 text-purple-600 dark:text-purple-400"
              />
            )}
          </div>
          <div className="text-sm text-gray-500 dark:text-gray-400 mb-4 flex flex-wrap gap-4">
            <span title={new Date(note.createdAt).toLocaleString()}>
              Created: {formatHumanDate(note.createdAt)}
            </span>
            <span title={new Date(note.updatedAt).toLocaleString()}>
              Updated: {formatHumanDate(note.updatedAt)}
            </span>
          </div>
          {!note.deletedAt && (
            <div className="mb-8">
              <TagInput tags={note.tags} onChange={handleTagsChange} />
            </div>
          )}
          {!note.deletedAt && (
            <NoteAiPanel
              loading={aiLoading}
              activeAction={aiAction}
              error={aiError}
              summary={summary}
              actions={actions}
              question={question}
              answer={answer}
              canAddActions={!note.deletedAt}
              onSummarize={() => runNoteAi("summarize")}
              onExtractActions={() => runNoteAi("extract-actions")}
              onAddActions={handleAddActions}
              onQuestionChange={setQuestion}
              onAsk={(nextQuestion) => runNoteAi("ask", nextQuestion)}
              onClose={() => {
                setSummary(null);
                setActions(null);
                setAnswer("");
                setAiError("");
              }}
            />
          )}
          {note.deletedAt && note.tags.length > 0 && (
            <div className="mb-8 flex flex-wrap gap-2">
              {note.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-purple-100 px-2.5 py-1 text-xs font-medium text-purple-800 dark:bg-purple-900 dark:text-purple-100"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
          <div
            ref={contentRef}
            className="prose prose-purple dark:prose-invert max-w-none overflow-hidden break-words text-gray-800 dark:text-gray-100"
            dangerouslySetInnerHTML={{ __html: note.content }}
          />
        </div>

        <div className="flex gap-2 float-right mt-4 items-center">
          {!note.deletedAt && (
            <button
              onClick={() => setShareOpen(true)}
              className="px-4 py-2 bg-transparent rounded-lg font-semibold transition-all duration-300 flex items-center gap-2"
              aria-label="Share note"
            >
              <Share2 size={16} className="text-purple-600" />
              <span className="text-sm text-gray-700 dark:text-gray-100">Share</span>
            </button>
          )}
          <DownloadNoteMenu
            title={note.title}
            content={note.content}
            menuClassName="absolute right-0 bottom-full z-20 mb-2 w-44 rounded-lg border border-gray-300 bg-white p-2 shadow-lg dark:border-gray-700 dark:bg-gray-800"
          />
          {note.deletedAt ? (
            <button
              onClick={handleRestore}
              className="px-4 py-2 bg-transparent rounded-lg font-semibold transition-all duration-300 flex items-center gap-2"
              aria-label="Restore note"
            >
              <RotateCcw size={16} className="text-purple-600" />
            </button>
          ) : (
            <>
              <button
                onClick={handleTogglePin}
                className="px-4 py-2 bg-transparent rounded-lg font-semibold transition-all duration-300 flex items-center gap-2"
                aria-label={note.pinned ? "Unpin note" : "Pin note"}
              >
                <Pin
                  size={16}
                  className={
                    note.pinned ? "text-purple-600" : "text-gray-500"
                  }
                />
              </button>
              <button
                onClick={handleDuplicate}
                className="px-4 py-2 bg-transparent rounded-lg font-semibold transition-all duration-300 flex items-center gap-2"
                aria-label="Duplicate note"
              >
                <Copy size={16} className="text-purple-600" />
              </button>
              <button
                onClick={() => navigate(`/editor/${note.id}`)}
                className="px-4 py-2 bg-transparent rounded-lg font-semibold transition-all duration-300 flex items-center gap-2"
                aria-label="Edit note"
              >
                <Edit3 size={16} className="text-purple-600" />
              </button>
            </>
          )}
          <button
            onClick={handleDelete}
            className="px-4 py-2 text-gray-300 rounded-lg font-semibold transition-all duration-300 flex items-center gap-2"
            aria-label={note.deletedAt ? "Delete forever" : "Move note to trash"}
          >
            <Trash2 size={16} className="text-red-600" />
          </button>
        </div>
      </div>

      <ShareNoteModal
        open={shareOpen}
        title={note.title}
        content={note.content}
        onClose={() => setShareOpen(false)}
      />
      <AppDialog
        open={Boolean(notice)}
        title="Could not delete note"
        message={notice}
        confirmLabel="OK"
        hideCancel
        onClose={() => setNotice("")}
        onConfirm={() => setNotice("")}
      />
    </div>
  );
};
