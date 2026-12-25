import { FilePlus, FileText, LayoutTemplate } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { AppDialog } from "../../components/AppDialog";
import { NOTE_TEMPLATES } from "../../note-templates";
import { clearDraft, loadDraft } from "../../utils";

const hasUnsavedDraft = () => {
  const draft = loadDraft();
  return Boolean(draft && (draft.title || draft.content || draft.tags?.length));
};

export const CreateNotePage: React.FC = () => {
  const navigate = useNavigate();
  const [choosingTemplate, setChoosingTemplate] = useState(false);
  const [pendingTemplateId, setPendingTemplateId] = useState<string | null>(null);

  const openTemplate = (templateId: string) => {
    clearDraft();
    navigate(`/editor?template=${templateId}`);
  };

  const startBlankNote = () => {
    navigate("/editor");
  };

  const startFromTemplate = (templateId: string) => {
    if (hasUnsavedDraft()) {
      setPendingTemplateId(templateId);
      return;
    }
    openTemplate(templateId);
  };

  return (
    <div className="min-h-screen bg-gray-50 px-6 pb-20 pt-24 transition-colors duration-300 dark:bg-gray-900 mt-8">
      <div className="mx-auto max-w-5xl">
        <h1 className="text-4xl font-bold text-gray-800 dark:text-gray-400">
          Create a note
        </h1>
        <p className="mt-2 text-gray-600 dark:text-gray-300">
          Start with a blank note, or use a template for a specific purpose.
        </p>

        {!choosingTemplate ? (
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            <button
              type="button"
              onClick={startBlankNote}
              className="rounded-2xl border border-gray-300 bg-white p-8 text-left shadow-lg transition-all duration-300 hover:-translate-y-1 hover:shadow-xl dark:border-gray-700 dark:bg-gray-800"
            >
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-purple-100 dark:bg-purple-900">
                <FilePlus
                  size={24}
                  className="text-purple-600 dark:text-purple-400"
                />
              </div>
              <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100">
                Blank note
              </h2>
              <p className="mt-2 text-gray-600 dark:text-gray-300">
                Create a new note from scratch and write freely.
              </p>
            </button>

            <button
              type="button"
              onClick={() => setChoosingTemplate(true)}
              className="rounded-2xl border border-gray-300 bg-white p-8 text-left shadow-lg transition-all duration-300 hover:-translate-y-1 hover:shadow-xl dark:border-gray-700 dark:bg-gray-800"
            >
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-purple-100 dark:bg-purple-900">
                <LayoutTemplate
                  size={24}
                  className="text-purple-600 dark:text-purple-400"
                />
              </div>
              <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100">
                Use a template
              </h2>
              <p className="mt-2 text-gray-600 dark:text-gray-300">
                Start from a ready-made note for a quote, meeting, plan,
                journal, research, interview, or another purpose.
              </p>
            </button>
          </div>
        ) : (
          <div className="mt-8">
            <button
              type="button"
              onClick={() => setChoosingTemplate(false)}
              className="mb-6 text-sm font-medium text-purple-600 hover:text-purple-700 dark:text-purple-400 dark:hover:text-purple-300"
            >
              Back to create options
            </button>
            <div className="grid gap-4 md:grid-cols-2">
              {NOTE_TEMPLATES.map((template) => (
                <button
                  key={template.id}
                  type="button"
                  onClick={() => startFromTemplate(template.id)}
                  className="rounded-2xl border border-gray-300 bg-white p-6 text-left shadow-md transition-all duration-300 hover:-translate-y-1 hover:shadow-lg dark:border-gray-700 dark:bg-gray-800"
                >
                  <div className="mb-3 flex items-center gap-2 text-purple-600 dark:text-purple-400">
                    <FileText size={18} />
                    <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100">
                      {template.name}
                    </h2>
                  </div>
                  <p className="text-gray-600 dark:text-gray-300">
                    {template.description}
                  </p>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <AppDialog
        open={Boolean(pendingTemplateId)}
        title="Replace unsaved draft?"
        message="You have an unsaved draft. Start this note anyway? The draft will be replaced."
        confirmLabel="Start this note"
        cancelLabel="Keep draft"
        onClose={() => setPendingTemplateId(null)}
        onConfirm={() => {
          if (!pendingTemplateId) return;
          const templateId = pendingTemplateId;
          setPendingTemplateId(null);
          openTemplate(templateId);
        }}
      />
    </div>
  );
};
