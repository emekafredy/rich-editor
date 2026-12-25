import { Link } from "react-router-dom";

const sections = [
  { id: "getting-started", title: "Getting started" },
  { id: "writing", title: "Writing notes" },
  { id: "media", title: "Media and embeds" },
  { id: "organizing", title: "Organizing notes" },
  { id: "saving", title: "Saving and backup" },
  { id: "shortcuts", title: "Keyboard shortcuts" },
];

export const DocsPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-50 pt-24 px-6 transition-colors duration-300 mt-8 mb-20 dark:bg-gray-900">
      <div className="mx-auto flex max-w-6xl flex-col gap-10 lg:flex-row">
        <aside className="lg:w-56 lg:shrink-0">
          <div className="lg:sticky lg:top-28">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
              On this page
            </p>
            <nav className="flex flex-col gap-2">
              {sections.map((section) => (
                <a
                  key={section.id}
                  href={`#${section.id}`}
                  className="text-sm text-gray-600 transition-colors duration-300 hover:text-purple-600 dark:text-gray-400 dark:hover:text-purple-400"
                >
                  {section.title}
                </a>
              ))}
            </nav>
          </div>
        </aside>

        <article className="min-w-0 flex-1">
          <p className="mb-2 text-sm font-medium text-purple-600 dark:text-purple-400">
            Documentation
          </p>
          <h1 className="mb-4 text-4xl font-bold text-gray-800 dark:text-gray-400">
            Editor
          </h1>
          <p className="mb-10 max-w-3xl text-lg leading-relaxed text-gray-600 dark:text-gray-300">
            Editor is a local-first notes app. You can write rich notes, embed
            media, and organize everything in this browser. Notes stay on your
            device unless you export them or use an AI feature.
          </p>

          <section id="getting-started" className="mb-12 scroll-mt-28">
            <h2 className="mb-3 text-2xl font-bold text-gray-800 dark:text-gray-300">
              Getting started
            </h2>
            <p className="mb-4 leading-relaxed text-gray-600 dark:text-gray-300">
              Create a note from the home page or My Notes. Choose a blank note
              or start from a template such as Quote, Meeting notes, Project
              plan, Daily journal, or Task list. Give it a title, then start
              writing. Save the note to open it in read view. From there
              you can edit, pin, tag, duplicate, download, summarize, extract
              actions, ask the note a question, or move it to trash.
            </p>
            <ul className="list-disc space-y-2 pl-5 text-gray-600 dark:text-gray-300">
              <li>
                <Link
                  to="/create"
                  className="text-purple-600 hover:underline dark:text-purple-400"
                >
                  Create a note
                </Link>
              </li>
              <li>
                <Link
                  to="/notes"
                  className="text-purple-600 hover:underline dark:text-purple-400"
                >
                  Browse My Notes
                </Link>
              </li>
              <li>Use the theme button in the header to switch light and dark mode.</li>
            </ul>
          </section>

          <section id="writing" className="mb-12 scroll-mt-28">
            <h2 className="mb-3 text-2xl font-bold text-gray-800 dark:text-gray-300">
              Writing notes
            </h2>
            <p className="mb-4 leading-relaxed text-gray-600 dark:text-gray-300">
              The editor supports everyday formatting: headings, fonts, colors,
              lists, alignment, quotes, code, and links. You can also add
              checklists and tables, undo or redo changes, and find or replace
              text in the current note.
            </p>
            <p className="leading-relaxed text-gray-600 dark:text-gray-300">
              Type{" "}
              <code className="rounded bg-gray-100 px-1.5 py-0.5 text-sm text-gray-800 dark:bg-gray-800 dark:text-gray-100">
                /
              </code>{" "}
              to open a menu of toolbar commands, then keep typing to filter and
              choose an option. Related commands such as headings, format,
              media, blocks, lists, adjust, and writing assistant are grouped.
              Hover a group to see its options.
              Markdown shortcuts also work as you type. Start a line with{" "}
              <code className="rounded bg-gray-100 px-1.5 py-0.5 text-sm text-gray-800 dark:bg-gray-800 dark:text-gray-100">
                #
              </code>{" "}
              for a heading,{" "}
              <code className="rounded bg-gray-100 px-1.5 py-0.5 text-sm text-gray-800 dark:bg-gray-800 dark:text-gray-100">
                -
              </code>{" "}
              for a list,{" "}
              <code className="rounded bg-gray-100 px-1.5 py-0.5 text-sm text-gray-800 dark:bg-gray-800 dark:text-gray-100">
                []
              </code>{" "}
              for a checklist, or{" "}
              <code className="rounded bg-gray-100 px-1.5 py-0.5 text-sm text-gray-800 dark:bg-gray-800 dark:text-gray-100">
                &gt;
              </code>{" "}
              for a quote. The editor also shows word count, character count,
              and estimated reading time. Notes can be up to 1,000 words.
            </p>
            <p className="mt-4 leading-relaxed text-gray-600 dark:text-gray-300">
              Highlight text to open writing assistant options, use Assist in
              the editor, or type{" "}
              <code className="rounded bg-gray-100 px-1.5 py-0.5 text-sm text-gray-800 dark:bg-gray-800 dark:text-gray-100">
                /
              </code>{" "}
              and open Writing assistant, to continue, rewrite, shorten,
              expand, fix grammar, or change the tone of the selected text or
              the current note. Review the preview, then accept or discard it.
              Writing assist sends the selected note text to an AI service so it
              can generate a suggestion. API keys stay on the server and are
              never shown in the app.
            </p>
            <p className="mt-4 leading-relaxed text-gray-600 dark:text-gray-300">
              While writing, Suggest title and tags proposes a title and tags
              from the note. Review the suggestion, then use the title, add the
              tags, or discard it. On a saved note, Summarize creates a short
              overview and key points. Extract actions finds tasks in the note
              and lets you add them as a checklist. Ask this note answers a
              question using only that note. These features send the note text
              to an AI service. API keys stay on the server and are never shown
              in the app.
            </p>
          </section>

          <section id="media" className="mb-12 scroll-mt-28">
            <h2 className="mb-3 text-2xl font-bold text-gray-800 dark:text-gray-300">
              Media and embeds
            </h2>
            <p className="mb-4 leading-relaxed text-gray-600 dark:text-gray-300">
              Notes can include images, videos, social posts, and link previews.
              Add an image by uploading a file, pasting it, dropping it into the
              editor, or using an image URL. Click an image to resize it or add
              a caption.
            </p>
            <p className="leading-relaxed text-gray-600 dark:text-gray-300">
              YouTube and Vimeo links can be embedded as videos. Social embeds
              support Twitter/X, Facebook, Instagram, and TikTok. Link previews
              turn a URL into a compact card with the page title and summary.
              Use the remove button on a block to take it out of the note.
            </p>
          </section>

          <section id="organizing" className="mb-12 scroll-mt-28">
            <h2 className="mb-3 text-2xl font-bold text-gray-800 dark:text-gray-300">
              Organizing notes
            </h2>
            <p className="mb-4 leading-relaxed text-gray-600 dark:text-gray-300">
              My Notes is the home for your notebook. Search looks through
              titles, note text, and tags. You can sort by last updated, date
              created, or title, and filter the list by tag.
            </p>
            <ul className="list-disc space-y-2 pl-5 text-gray-600 dark:text-gray-300">
              <li>Pin important notes so they stay at the top of the list.</li>
              <li>Add tags while writing or from the note details page.</li>
              <li>
                While writing, you can ask AI to suggest a title and tags, then
                confirm before they are applied.
              </li>
              <li>Duplicate a note when you want a copy to edit separately.</li>
              <li>
                Delete moves a note to Trash. Restore it later, or delete it
                forever.
              </li>
            </ul>
          </section>

          <section id="saving" className="mb-12 scroll-mt-28">
            <h2 className="mb-3 text-2xl font-bold text-gray-800 dark:text-gray-300">
              Saving and backup
            </h2>
            <p className="mb-4 leading-relaxed text-gray-600 dark:text-gray-300">
              Drafts autosave while you write. Existing notes also autosave
              after you start editing. If you leave with unsaved changes, the
              app asks you to confirm first.
            </p>
            <p className="leading-relaxed text-gray-600 dark:text-gray-300">
              Open a saved note and use Download to save it as a PDF or Word
              file. From the editor you can also copy or download a note as HTML
              or Markdown, download PDF or Word, or print it. From My Notes,
              open Actions to export notes as a JSON file or import notes from a
              JSON file. The import dialog includes a template, and format
              errors are shown if a file cannot be imported.
            </p>
          </section>

          <section id="shortcuts" className="scroll-mt-28">
            <h2 className="mb-3 text-2xl font-bold text-gray-800 dark:text-gray-300">
              Keyboard shortcuts
            </h2>
            <div className="overflow-hidden rounded-xl border border-gray-300 dark:border-gray-700">
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Shortcut</th>
                    <th className="px-4 py-3 font-semibold">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 bg-white text-gray-600 dark:divide-gray-700 dark:bg-gray-900 dark:text-gray-300">
                  <tr>
                    <td className="px-4 py-3 font-medium text-gray-800 dark:text-gray-100">
                      Cmd/Ctrl + N
                    </td>
                    <td className="px-4 py-3">Choose how to create a note</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-medium text-gray-800 dark:text-gray-100">
                      Cmd/Ctrl + K
                    </td>
                    <td className="px-4 py-3">Search notes</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-medium text-gray-800 dark:text-gray-100">
                      Cmd/Ctrl + S
                    </td>
                    <td className="px-4 py-3">Save the current note</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-medium text-gray-800 dark:text-gray-100">
                      Cmd/Ctrl + F
                    </td>
                    <td className="px-4 py-3">Find and replace in the editor</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-medium text-gray-800 dark:text-gray-100">
                      /
                    </td>
                    <td className="px-4 py-3">Open the toolbar command menu</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>
        </article>
      </div>
    </div>
  );
};
