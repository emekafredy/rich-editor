import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { ProviderProps } from "../types/context";
import { Note, NotesContextProps } from "../types/note";
import { normalizeTags } from "../utils";

const NotesContext = createContext<NotesContextProps | undefined>(undefined);
const STORAGE_KEY = "rich-text-notes";

export const useNotes = () => {
  const context = useContext(NotesContext);
  if (context === undefined) {
    throw new Error("useNotes must be used within a NotesProvider");
  }
  return context;
};

const generateId = (): string => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

export const normalizeNote = (value: unknown): Note | null => {
  if (!value || typeof value !== "object") return null;

  const note = value as Partial<Note> & Record<string, unknown>;
  if (typeof note.id !== "string" || !note.id) return null;

  const now = new Date().toISOString();

  return {
    id: note.id,
    title: typeof note.title === "string" && note.title.trim() ? note.title : "Untitled",
    content: typeof note.content === "string" ? note.content : "",
    createdAt: typeof note.createdAt === "string" ? note.createdAt : now,
    updatedAt: typeof note.updatedAt === "string" ? note.updatedAt : now,
    tags: normalizeTags(note.tags),
    pinned: Boolean(note.pinned),
    deletedAt: typeof note.deletedAt === "string" ? note.deletedAt : null,
  };
};

const readStoredNotes = (): Note[] => {
  const savedNotes = localStorage.getItem(STORAGE_KEY);
  if (!savedNotes) return [];

  const parsed = JSON.parse(savedNotes);
  if (!Array.isArray(parsed)) return [];

  return parsed
    .map(normalizeNote)
    .filter((note): note is Note => Boolean(note));
};

export const NotesProvider: React.FC<ProviderProps> = ({ children }) => {
  const [allNotes, setAllNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const notes = useMemo(
    () => allNotes.filter((note) => !note.deletedAt),
    [allNotes]
  );
  const trashedNotes = useMemo(
    () => allNotes.filter((note) => Boolean(note.deletedAt)),
    [allNotes]
  );

  useEffect(() => {
    loadNotes();
  }, []);

  const persistNotes = (updatedNotes: Note[]): void => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedNotes));
    } catch (error) {
      if (
        error instanceof DOMException &&
        (error.name === "QuotaExceededError" ||
          error.name === "NS_ERROR_DOM_QUOTA_REACHED")
      ) {
        throw new Error(
          "Storage is full. Try a smaller image or delete some notes."
        );
      }
      throw error;
    }

    setAllNotes(updatedNotes);
  };

  const loadNotes = async (): Promise<void> => {
    try {
      setLoading(true);
      const storedNotes = readStoredNotes();
      setAllNotes(storedNotes);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(storedNotes));
    } catch (error) {
      console.error("Error loading notes:", error);
    } finally {
      setLoading(false);
    }
  };

  const saveNote = async (noteData: Partial<Note>): Promise<Note> => {
    try {
      const now = new Date().toISOString();
      const currentNotes = allNotes.length ? allNotes : readStoredNotes();

      if (noteData.id) {
        const existing = currentNotes.find((note) => note.id === noteData.id);
        if (!existing) throw new Error("Note not found");

        const updatedNote: Note = {
          ...existing,
          title:
            typeof noteData.title === "string"
              ? noteData.title.trim() || "Untitled"
              : existing.title,
          content:
            typeof noteData.content === "string"
              ? noteData.content
              : existing.content,
          tags:
            noteData.tags !== undefined
              ? normalizeTags(noteData.tags)
              : existing.tags,
          pinned:
            typeof noteData.pinned === "boolean"
              ? noteData.pinned
              : existing.pinned,
          updatedAt: now,
        };

        persistNotes(
          currentNotes.map((note) =>
            note.id === noteData.id ? updatedNote : note
          )
        );
        return updatedNote;
      }

      const newNote: Note = {
        id: generateId(),
        title: noteData.title?.trim() || "Untitled",
        content: noteData.content || "",
        createdAt: now,
        updatedAt: now,
        tags: normalizeTags(noteData.tags),
        pinned: Boolean(noteData.pinned),
        deletedAt: null,
      };

      persistNotes([newNote, ...currentNotes]);
      return newNote;
    } catch (error) {
      console.error("Error saving note:", error);
      throw error;
    }
  };

  const updateNote = (
    id: string,
    updater: (note: Note) => Note,
    persist = true
  ): Note => {
    const currentNotes = allNotes.length ? allNotes : readStoredNotes();
    const existing = currentNotes.find((note) => note.id === id);
    if (!existing) throw new Error("Note not found");

    const updatedNote = updater(existing);
    const updatedNotes = currentNotes.map((note) =>
      note.id === id ? updatedNote : note
    );

    if (persist) persistNotes(updatedNotes);
    else setAllNotes(updatedNotes);

    return updatedNote;
  };

  const deleteNote = async (id: string): Promise<void> => {
    try {
      updateNote(id, (note) => ({
        ...note,
        deletedAt: new Date().toISOString(),
        pinned: false,
      }));
    } catch (error) {
      console.error("Error deleting note:", error);
      throw error;
    }
  };

  const restoreNote = async (id: string): Promise<void> => {
    try {
      updateNote(id, (note) => ({
        ...note,
        deletedAt: null,
        updatedAt: new Date().toISOString(),
      }));
    } catch (error) {
      console.error("Error restoring note:", error);
      throw error;
    }
  };

  const permanentlyDeleteNote = async (id: string): Promise<void> => {
    try {
      const currentNotes = allNotes.length ? allNotes : readStoredNotes();
      persistNotes(currentNotes.filter((note) => note.id !== id));
    } catch (error) {
      console.error("Error permanently deleting note:", error);
      throw error;
    }
  };

  const emptyTrash = async (): Promise<void> => {
    try {
      const currentNotes = allNotes.length ? allNotes : readStoredNotes();
      persistNotes(currentNotes.filter((note) => !note.deletedAt));
    } catch (error) {
      console.error("Error emptying trash:", error);
      throw error;
    }
  };

  const duplicateNote = async (id: string): Promise<Note> => {
    try {
      const currentNotes = allNotes.length ? allNotes : readStoredNotes();
      const existing = currentNotes.find((note) => note.id === id);
      if (!existing) throw new Error("Note not found");

      const now = new Date().toISOString();
      const copy: Note = {
        ...existing,
        id: generateId(),
        title: `${existing.title || "Untitled"} (copy)`,
        createdAt: now,
        updatedAt: now,
        pinned: false,
        deletedAt: null,
      };

      persistNotes([copy, ...currentNotes]);
      return copy;
    } catch (error) {
      console.error("Error duplicating note:", error);
      throw error;
    }
  };

  const togglePin = async (id: string): Promise<void> => {
    try {
      updateNote(id, (note) => ({
        ...note,
        pinned: !note.pinned,
      }));
    } catch (error) {
      console.error("Error pinning note:", error);
      throw error;
    }
  };

  const updateNoteTags = async (id: string, tags: string[]): Promise<void> => {
    try {
      updateNote(id, (note) => ({
        ...note,
        tags: normalizeTags(tags),
        updatedAt: new Date().toISOString(),
      }));
    } catch (error) {
      console.error("Error updating tags:", error);
      throw error;
    }
  };

  const importNotes = async (incoming: unknown): Promise<number> => {
    const source = Array.isArray(incoming)
      ? incoming
      : incoming &&
          typeof incoming === "object" &&
          Array.isArray((incoming as { notes?: unknown }).notes)
        ? (incoming as { notes: unknown[] }).notes
        : null;

    if (!source) {
      throw new Error("Backup file must contain a list of notes.");
    }

    const imported = source
      .map((item) => {
        const normalized = normalizeNote(item);
        if (normalized) return normalized;
        if (item && typeof item === "object") {
          return normalizeNote({
            ...(item as object),
            id: generateId(),
          });
        }
        return null;
      })
      .filter((note): note is Note => Boolean(note));

    if (!imported.length) {
      throw new Error("No valid notes were found in that backup.");
    }

    const currentNotes = allNotes.length ? allNotes : readStoredNotes();
    const byId = new Map(currentNotes.map((note) => [note.id, note]));

    imported.forEach((note) => {
      const existing = byId.get(note.id);
      if (
        !existing ||
        new Date(note.updatedAt).getTime() >= new Date(existing.updatedAt).getTime()
      ) {
        byId.set(note.id, note);
      }
    });

    const merged = Array.from(byId.values()).sort(
      (a, b) =>
        new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
    persistNotes(merged);
    return imported.length;
  };

  const getNote = async (id: string): Promise<Note | null> => {
    const currentNotes = allNotes.length ? allNotes : readStoredNotes();

    try {
      return currentNotes.find((note) => note.id === id) || null;
    } catch (error) {
      console.error("Error getting note:", error);
      return null;
    }
  };

  const value: NotesContextProps = {
    notes,
    trashedNotes,
    loading,
    saveNote,
    deleteNote,
    restoreNote,
    permanentlyDeleteNote,
    emptyTrash,
    duplicateNote,
    togglePin,
    updateNoteTags,
    importNotes,
    getNote,
    loadNotes,
  };

  return (
    <NotesContext.Provider value={value}>{children}</NotesContext.Provider>
  );
};
