export type Note = {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  tags: string[];
  pinned: boolean;
  deletedAt: string | null;
};

export type NoteSort = "updated" | "created" | "title-asc" | "title-desc";

export type NotesContextProps = {
  notes: Note[];
  trashedNotes: Note[];
  loading: boolean;
  saveNote: (note: Partial<Note>) => Promise<Note>;
  deleteNote: (id: string) => Promise<void>;
  restoreNote: (id: string) => Promise<void>;
  permanentlyDeleteNote: (id: string) => Promise<void>;
  emptyTrash: () => Promise<void>;
  duplicateNote: (id: string) => Promise<Note>;
  togglePin: (id: string) => Promise<void>;
  updateNoteTags: (id: string, tags: string[]) => Promise<void>;
  importNotes: (notes: unknown) => Promise<number>;
  getNote: (id: string) => Promise<Note | null>;
  loadNotes: () => Promise<void>;
};
