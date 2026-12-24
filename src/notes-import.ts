export const NOTES_IMPORT_TEMPLATE = {
  exportedAt: "2026-01-01T00:00:00.000Z",
  notes: [
    {
      id: "example-note-1",
      title: "Example note",
      content: "<p>Write your note content as HTML.</p>",
      createdAt: "2026-01-01T00:00:00.000Z",
      updatedAt: "2026-01-01T00:00:00.000Z",
      tags: ["example"],
      pinned: false,
      deletedAt: null,
    },
  ],
};

export type NotesImportValidation =
  | { ok: true; notes: unknown[] }
  | { ok: false; errors: string[] };

const isRecord = (value: unknown): value is Record<string, unknown> =>
  Boolean(value) && typeof value === "object" && !Array.isArray(value);

const describeNote = (note: Record<string, unknown>, index: number) => {
  const title = typeof note.title === "string" ? note.title.trim() : "";
  return title ? `Note ${index + 1} ("${title}")` : `Note ${index + 1}`;
};

const validateNote = (value: unknown, index: number): string[] => {
  if (!isRecord(value)) {
    return [`Note ${index + 1} must be an object.`];
  }

  const errors: string[] = [];
  const label = describeNote(value, index);

  if (value.id !== undefined && (typeof value.id !== "string" || !value.id.trim())) {
    errors.push(`${label}: id must be a non-empty string.`);
  }

  if (value.title !== undefined && typeof value.title !== "string") {
    errors.push(`${label}: title must be text.`);
  }

  if (value.content !== undefined && typeof value.content !== "string") {
    errors.push(`${label}: content must be HTML text.`);
  }

  const hasTitle = typeof value.title === "string" && value.title.trim();
  const hasContent = typeof value.content === "string" && value.content.trim();
  if (!hasTitle && !hasContent) {
    errors.push(`${label}: include a title or content.`);
  }

  if (value.tags !== undefined) {
    if (!Array.isArray(value.tags) || value.tags.some((tag) => typeof tag !== "string")) {
      errors.push(`${label}: tags must be a list of text labels.`);
    }
  }

  if (value.pinned !== undefined && typeof value.pinned !== "boolean") {
    errors.push(`${label}: pinned must be true or false.`);
  }

  if (value.createdAt !== undefined && typeof value.createdAt !== "string") {
    errors.push(`${label}: createdAt must be a date string.`);
  }

  if (value.updatedAt !== undefined && typeof value.updatedAt !== "string") {
    errors.push(`${label}: updatedAt must be a date string.`);
  }

  if (
    value.deletedAt !== undefined &&
    value.deletedAt !== null &&
    typeof value.deletedAt !== "string"
  ) {
    errors.push(`${label}: deletedAt must be a date string or null.`);
  }

  return errors;
};

export const validateNotesImport = (parsed: unknown): NotesImportValidation => {
  const notes = Array.isArray(parsed)
    ? parsed
    : isRecord(parsed) && Array.isArray(parsed.notes)
      ? parsed.notes
      : null;

  if (!notes) {
    return {
      ok: false,
      errors: [
        'The file must be a JSON object with a "notes" list, or a JSON list of notes.',
      ],
    };
  }

  if (!notes.length) {
    return {
      ok: false,
      errors: ["The file does not contain any notes."],
    };
  }

  const errors = notes.flatMap((note, index) => validateNote(note, index));
  if (errors.length) {
    return { ok: false, errors };
  }

  return { ok: true, notes };
};

export const parseNotesImportFile = async (
  file: File
): Promise<NotesImportValidation> => {
  const isJsonFile =
    file.type === "application/json" || file.name.toLowerCase().endsWith(".json");

  if (!isJsonFile) {
    return {
      ok: false,
      errors: ["Choose a JSON file."],
    };
  }

  let text = "";
  try {
    text = await file.text();
  } catch {
    return {
      ok: false,
      errors: ["Could not read that file."],
    };
  }

  if (!text.trim()) {
    return {
      ok: false,
      errors: ["The file is empty."],
    };
  }

  try {
    return validateNotesImport(JSON.parse(text));
  } catch {
    return {
      ok: false,
      errors: ["This file is not valid JSON. Check the template and try again."],
    };
  }
};
