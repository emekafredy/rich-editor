import {
  ChevronDown,
  Copy,
  Download,
  Edit3,
  FileText,
  Pin,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  Upload,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import { ImportNotesModal } from "../../components/ImportNotesModal";
import { useNotes } from "../../context/NotesProvider";
import { Note, NoteSort } from "../../types/note";
import {
  downloadFile,
  getFirstImageSrc,
  getWordsCount,
  stripHtml,
} from "../../utils";

const sortNotes = (notes: Note[], sort: NoteSort): Note[] => {
  const sorted = [...notes].sort((a, b) => {
    if (sort === "created") {
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    }
    if (sort === "title-asc") {
      return a.title.localeCompare(b.title, undefined, { sensitivity: "base" });
    }
    if (sort === "title-desc") {
      return b.title.localeCompare(a.title, undefined, { sensitivity: "base" });
    }
    return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
  });

  return sorted.sort((a, b) => Number(b.pinned) - Number(a.pinned));
};

export const NotesPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    notes,
    trashedNotes,
    loading,
    deleteNote,
    restoreNote,
    permanentlyDeleteNote,
    emptyTrash,
    duplicateNote,
    togglePin,
    importNotes,
  } = useNotes();

  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [sort, setSort] = useState<NoteSort>("updated");
  const [view, setView] = useState<"notes" | "trash">("notes");
  const [status, setStatus] = useState("");
  const [actionsOpen, setActionsOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const searchRef = useRef<HTMLInputElement | null>(null);
  const actionsRef = useRef<HTMLDivElement | null>(null);

  const allTags = useMemo(() => {
    const tags = new Set<string>();
    notes.forEach((note) => note.tags.forEach((tag) => tags.add(tag)));
    return Array.from(tags).sort((a, b) =>
      a.localeCompare(b, undefined, { sensitivity: "base" })
    );
  }, [notes]);

  const visibleNotes = useMemo(() => {
    const source = view === "trash" ? trashedNotes : notes;
    const query = searchQuery.trim().toLowerCase();

    const filtered = source.filter((note) => {
      const matchesTag =
        view === "trash" || !selectedTag || note.tags.includes(selectedTag);
      if (!matchesTag) return false;
      if (!query) return true;

      const haystack = `${note.title} ${stripHtml(note.content)} ${note.tags.join(
        " "
      )}`.toLowerCase();
      return haystack.includes(query);
    });

    return sortNotes(filtered, sort);
  }, [notes, trashedNotes, searchQuery, selectedTag, sort, view]);

  useEffect(() => {
    const focusSearch = () => searchRef.current?.focus();
    window.addEventListener("focus-notes-search", focusSearch);

    if ((location.state as { focusSearch?: boolean } | null)?.focusSearch) {
      focusSearch();
    }

    return () => window.removeEventListener("focus-notes-search", focusSearch);
  }, [location.state]);

  useEffect(() => {
    if (!actionsOpen) return;

    const onPointerDown = (event: MouseEvent) => {
      if (!actionsRef.current?.contains(event.target as Node)) {
        setActionsOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActionsOpen(false);
    };

    window.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [actionsOpen]);

  const getPreviewText = (content: string): string => {
    const text = stripHtml(content);
    return text.length > 150 ? text.substring(0, 150) + "..." : text;
  };

  const handleDuplicate = async (
    id: string,
    e: React.MouseEvent<HTMLButtonElement>
  ) => {
    e.stopPropagation();
    const copy = await duplicateNote(id);
    navigate(`/note/${copy.id}`);
  };

  const handleExportBackup = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      notes: [...notes, ...trashedNotes],
    };
    downloadFile(
      `notes-backup-${new Date().toISOString().slice(0, 10)}.json`,
      JSON.stringify(payload, null, 2),
      "application/json"
    );
    setStatus("Notes exported");
  };

  const handleImportNotes = async (incoming: unknown[]) => {
    const count = await importNotes(incoming);
    setStatus(`Imported ${count} ${count === 1 ? "note" : "notes"}`);
    return count;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pt-24 px-6">
        <div className="max-w-6xl mx-auto text-center">
          <div className="animate-pulse text-purple-600 dark:text-purple-400">
            Loading notes...
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pt-24 px-6 transition-colors duration-300 mt-8 mb-20">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
          <div>
            <h1 className="text-4xl font-bold text-gray-800 dark:text-gray-400">
              {view === "trash" ? "Trash" : "My Notes"}
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              {view === "trash"
                ? `${trashedNotes.length} ${
                    trashedNotes.length === 1 ? "note" : "notes"
                  } in trash`
                : `${notes.length} ${notes.length === 1 ? "note" : "notes"} created`}
            </p>
          </div>

          <div className="relative" ref={actionsRef}>
            <button
              type="button"
              onClick={() => setActionsOpen((open) => !open)}
              className="px-4 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-semibold transition-all duration-300 flex items-center gap-2"
              aria-haspopup="menu"
              aria-expanded={actionsOpen}
            >
              Actions
              <ChevronDown size={18} />
            </button>
            {actionsOpen && (
              <div
                className="absolute right-0 z-20 mt-2 w-52 rounded-lg border border-gray-300 bg-white p-2 shadow-lg dark:border-gray-700 dark:bg-gray-800"
                role="menu"
              >
                <button
                  type="button"
                  role="menuitem"
                  className="flex w-full items-center gap-2 rounded px-3 py-2 text-left text-sm text-gray-700 hover:bg-purple-50 dark:text-gray-100 dark:hover:bg-gray-700"
                  onClick={() => {
                    setActionsOpen(false);
                    navigate("/editor");
                  }}
                >
                  <Plus size={16} />
                  New Note
                </button>
                <button
                  type="button"
                  role="menuitem"
                  className="flex w-full items-center gap-2 rounded px-3 py-2 text-left text-sm text-gray-700 hover:bg-purple-50 dark:text-gray-100 dark:hover:bg-gray-700"
                  onClick={() => {
                    setActionsOpen(false);
                    handleExportBackup();
                  }}
                >
                  <Download size={16} />
                  Export notes
                </button>
                <button
                  type="button"
                  role="menuitem"
                  className="flex w-full items-center gap-2 rounded px-3 py-2 text-left text-sm text-gray-700 hover:bg-purple-50 dark:text-gray-100 dark:hover:bg-gray-700"
                  onClick={() => {
                    setActionsOpen(false);
                    setImportOpen(true);
                  }}
                >
                  <Upload size={16} />
                  Import notes
                </button>
              </div>
            )}
          </div>
        </div>

        {status && (
          <p className="mb-4 text-sm text-purple-700 dark:text-purple-300">
            {status}
          </p>
        )}

        <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search
              className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400"
              size={20}
            />
            <input
              ref={searchRef}
              type="text"
              value={searchQuery}
              placeholder="Search notes by title, text, or tag..."
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setSearchQuery(e.target.value)
              }
              className="w-full pl-12 pr-4 py-3 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-gray-800 dark:text-white transition-colors duration-300"
            />
          </div>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as NoteSort)}
            className="rounded-lg border border-gray-300 bg-white px-3 py-3 text-gray-800 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
          >
            <option value="updated">Last updated</option>
            <option value="created">Date created</option>
            <option value="title-asc">Title A–Z</option>
            <option value="title-desc">Title Z–A</option>
          </select>
        </div>

        <div className="mb-6 flex flex-wrap items-center gap-2">
          <button
            onClick={() => setView("notes")}
            className={`rounded-full px-3 py-1.5 text-sm font-medium ${
              view === "notes"
                ? "bg-purple-600 text-white"
                : "bg-white text-gray-700 dark:bg-gray-800 dark:text-gray-300"
            }`}
          >
            Notes
          </button>
          <button
            onClick={() => setView("trash")}
            className={`rounded-full px-3 py-1.5 text-sm font-medium ${
              view === "trash"
                ? "bg-purple-600 text-white"
                : "bg-white text-gray-700 dark:bg-gray-800 dark:text-gray-300"
            }`}
          >
            Trash ({trashedNotes.length})
          </button>
          {view === "trash" && trashedNotes.length > 0 && (
            <button
              onClick={() => emptyTrash()}
              className="rounded-full px-3 py-1.5 text-sm font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-950"
            >
              Empty trash
            </button>
          )}
        </div>

        {view === "notes" && allTags.length > 0 && (
          <div className="mb-6 flex flex-wrap gap-2">
            <button
              onClick={() => setSelectedTag(null)}
              className={`rounded-full px-3 py-1 text-xs font-medium ${
                !selectedTag
                  ? "bg-purple-600 text-white"
                  : "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-100"
              }`}
            >
              All tags
            </button>
            {allTags.map((tag) => (
              <button
                key={tag}
                onClick={() =>
                  setSelectedTag((current) => (current === tag ? null : tag))
                }
                className={`rounded-full px-3 py-1 text-xs font-medium ${
                  selectedTag === tag
                    ? "bg-purple-600 text-white"
                    : "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-100"
                }`}
              >
                {tag}
              </button>
            ))}
          </div>
        )}

        {visibleNotes.length === 0 ? (
          <div className="text-center py-20">
            <FileText
              size={64}
              className="mx-auto mb-4 text-purple-200 dark:text-gray-600"
            />
            <h3 className="text-2xl font-semibold text-gray-600 dark:text-gray-400 mb-2">
              {view === "trash"
                ? "Trash is empty"
                : searchQuery || selectedTag
                  ? "No notes found"
                  : "No notes yet"}
            </h3>
            <p className="text-gray-500 dark:text-gray-400 mb-6">
              {view === "trash"
                ? "Deleted notes stay here until you restore or permanently remove them"
                : searchQuery || selectedTag
                  ? "Try a different search term or tag"
                  : "Start creating your first note"}
            </p>
            {view === "notes" && !searchQuery && !selectedTag && (
              <button
                onClick={() => navigate("/editor")}
                className="px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-semibold transition-all duration-300"
              >
                Create Note
              </button>
            )}
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {visibleNotes.map((note: Note) => {
              const thumbnail = getFirstImageSrc(note.content);
              const wordCount = getWordsCount(stripHtml(note.content));

              return (
                <div
                  key={note.id}
                  onClick={() => navigate(`/note/${note.id}`)}
                  className="flex h-full flex-col bg-white dark:bg-gray-800 rounded-xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden cursor-pointer transform hover:-translate-y-1"
                >
                  {thumbnail && (
                    <img
                      src={thumbnail}
                      alt=""
                      className="h-36 w-full object-cover"
                    />
                  )}
                  <div className="flex flex-1 flex-col p-6">
                    <div className="mb-2 flex items-start justify-between gap-2">
                      <h3 className="text-xl font-bold text-gray-800 dark:text-gray-400 truncate">
                        {note.title || "Untitled"}
                      </h3>
                      {note.pinned && view === "notes" && (
                        <Pin
                          size={16}
                          className="mt-1 shrink-0 text-purple-600 dark:text-purple-400"
                        />
                      )}
                    </div>
                    <p className="text-gray-600 dark:text-gray-400 text-sm mb-3 line-clamp-3">
                      {getPreviewText(note.content) || "No content"}
                    </p>
                    {note.tags.length > 0 && (
                      <div className="mb-3 flex flex-wrap gap-1.5">
                        {note.tags.map((tag) => (
                          <button
                            key={tag}
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              if (view === "notes") setSelectedTag(tag);
                            }}
                            className="rounded-full bg-purple-100 px-2 py-0.5 text-xs text-purple-800 dark:bg-purple-900 dark:text-purple-100"
                          >
                            {tag}
                          </button>
                        ))}
                      </div>
                    )}
                    <div className="mt-auto flex justify-between items-center gap-2">
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        {new Date(
                          view === "trash" && note.deletedAt
                            ? note.deletedAt
                            : note.updatedAt
                        ).toLocaleDateString()}{" "}
                        · {wordCount} {wordCount === 1 ? "word" : "words"}
                      </span>
                      <div className="flex gap-1">
                        {view === "trash" ? (
                          <>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                restoreNote(note.id);
                              }}
                              className="p-2 text-purple-600 dark:text-purple-400 hover:bg-purple-50 dark:hover:bg-purple-900 rounded-lg transition-all duration-300"
                              aria-label="Restore note"
                            >
                              <RotateCcw size={16} />
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                permanentlyDeleteNote(note.id);
                              }}
                              className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-950 rounded-lg transition-all duration-300"
                              aria-label="Delete forever"
                            >
                              <Trash2 size={16} />
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                togglePin(note.id);
                              }}
                              className={`p-2 rounded-lg transition-all duration-300 ${
                                note.pinned
                                  ? "text-purple-600 bg-purple-50 dark:bg-purple-900"
                                  : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700"
                              }`}
                              aria-label={note.pinned ? "Unpin note" : "Pin note"}
                            >
                              <Pin size={16} />
                            </button>
                            <button
                              onClick={(e) => handleDuplicate(note.id, e)}
                              className="p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-all duration-300"
                              aria-label="Duplicate note"
                            >
                              <Copy size={16} />
                            </button>
                            <button
                              onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
                                e.stopPropagation();
                                navigate(`/editor/${note.id}`);
                              }}
                              className="p-2 text-purple-600 dark:text-purple-400 hover:bg-purple-50 dark:hover:bg-purple-900 rounded-lg transition-all duration-300"
                              aria-label="Edit note"
                            >
                              <Edit3 size={16} />
                            </button>
                            <button
                              onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
                                e.stopPropagation();
                                deleteNote(note.id);
                              }}
                              className="p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-all duration-300"
                              aria-label="Move note to trash"
                            >
                              <Trash2 size={16} />
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <ImportNotesModal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        onImport={handleImportNotes}
      />
    </div>
  );
};
