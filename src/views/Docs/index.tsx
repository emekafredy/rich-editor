import { Link } from "react-router-dom";

const sections = [
  { id: "getting-started", title: "Getting started" },
  { id: "writing", title: "Writing notes" },
  { id: "ai", title: "AI features" },
  { id: "media", title: "Media and embeds" },
  { id: "organizing", title: "Organizing notes" },
  { id: "saving", title: "Saving and backup" },
  { id: "shortcuts", title: "Keyboard shortcuts" },
];

const codeClass =
  "rounded bg-gray-100 px-1.5 py-0.5 text-sm text-gray-800 dark:bg-gray-800 dark:text-gray-100";
const bodyClass = "leading-relaxed text-gray-600 dark:text-gray-300";
const headingClass = "mb-3 text-2xl font-bold text-gray-800 dark:text-gray-300";
const subheadingClass =
  "mb-2 mt-6 text-lg font-semibold text-gray-800 dark:text-gray-300";
const listClass = "list-decimal space-y-2 pl-5 text-gray-600 dark:text-gray-300";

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
            media, use AI tools, and organize everything in this browser. Notes
            stay on your device unless you export them or use an AI feature.
          </p>

          <section id="getting-started" className="mb-12 scroll-mt-28">
            <h2 className={headingClass}>Getting started</h2>
            <p className={`mb-4 ${bodyClass}`}>
              Use these steps to create your first note and find it again later.
            </p>
            <ol className={listClass}>
              <li>
                Open{" "}
                <Link
                  to="/create"
                  className="text-purple-600 hover:underline dark:text-purple-400"
                >
                  Create a note
                </Link>
                .
              </li>
              <li>Choose Blank note, or Use a template and pick a purpose.</li>
              <li>Add a title, then write in the editor.</li>
              <li>Click Save Note. The note opens in read view.</li>
              <li>
                Open{" "}
                <Link
                  to="/notes"
                  className="text-purple-600 hover:underline dark:text-purple-400"
                >
                  My Notes
                </Link>{" "}
                to search, pin, or reopen a saved note.
              </li>
            </ol>
            <p className={`mt-4 ${bodyClass}`}>
              Use the theme button in the header to switch light and dark mode.
            </p>
          </section>

          <section id="writing" className="mb-12 scroll-mt-28">
            <h2 className={headingClass}>Writing notes</h2>

            <h3 className={subheadingClass}>Start from a template</h3>
            <ol className={listClass}>
              <li>Go to Create a note and choose Use a template.</li>
              <li>
                Pick a template such as Quote, Meeting notes, Project plan,
                Daily journal, Task list, Research notes, Weekly review, Event
                plan, Interview notes, or Reading notes.
              </li>
              <li>Edit the sample text, tables, checklists, and link previews.</li>
              <li>Save the note when you are ready.</li>
            </ol>

            <h3 className={subheadingClass}>Format text</h3>
            <ol className={listClass}>
              <li>Select the text you want to change.</li>
              <li>
                Use the toolbar for headings, fonts, colors, lists, alignment,
                quotes, code, and links.
              </li>
              <li>
                Type{" "}
                <code className={codeClass}>/</code> to open the command menu,
                then keep typing to filter. Hover a group such as Heading,
                Format, Media, Blocks, or Writing assistant to see its options.
              </li>
              <li>
                Markdown shortcuts also work as you type. Start a line with{" "}
                <code className={codeClass}>#</code> for a heading,{" "}
                <code className={codeClass}>-</code> for a list,{" "}
                <code className={codeClass}>[]</code> for a checklist, or{" "}
                <code className={codeClass}>&gt;</code> for a quote.
              </li>
            </ol>

            <h3 className={subheadingClass}>Find, undo, and stay within the limit</h3>
            <ol className={listClass}>
              <li>
                Press Cmd/Ctrl + F to find and replace text in the current note.
              </li>
              <li>Use undo or redo if you need to reverse a change.</li>
              <li>
                Watch the word count under the editor. Notes can be up to 1,000
                words.
              </li>
            </ol>
          </section>

          <section id="ai" className="mb-12 scroll-mt-28">
            <h2 className={headingClass}>AI features</h2>
            <p className={`mb-4 ${bodyClass}`}>
              Each AI tool runs only when you ask for it. When you use one, the
              selected text or the current note is sent to an AI service so it
              can generate a response. API keys stay on the server and are never
              shown in the app.
            </p>

            <h3 className={subheadingClass}>Writing assist</h3>
            <ol className={listClass}>
              <li>
                Highlight text, click Assist, or type{" "}
                <code className={codeClass}>/</code> and open Writing assistant.
              </li>
              <li>
                Choose continue, rewrite, shorten, expand, fix grammar, or
                change the tone.
              </li>
              <li>Generate a preview, then accept or discard it.</li>
            </ol>

            <h3 className={subheadingClass}>Suggest title and tags</h3>
            <ol className={listClass}>
              <li>Write some note text in the editor.</li>
              <li>Click Suggest title and tags under the tag field.</li>
              <li>
                Review the suggestion, then use the title, add the tags, use
                both, or discard it.
              </li>
            </ol>

            <h3 className={subheadingClass}>Summarize</h3>
            <ol className={listClass}>
              <li>Open a saved note.</li>
              <li>In the Note AI box, click Summarize.</li>
              <li>
                Read the overview and key points. The summary stays on the page
                and does not change the note.
              </li>
            </ol>

            <h3 className={subheadingClass}>Extract actions</h3>
            <ol className={listClass}>
              <li>Open a saved note and click Extract actions.</li>
              <li>Review the tasks found in the note.</li>
              <li>Click Add checklist to note if you want those items saved.</li>
            </ol>

            <h3 className={subheadingClass}>Ask this note</h3>
            <ol className={listClass}>
              <li>Open a saved note.</li>
              <li>
                Type a question, or use a prompt such as “What did I decide?”
                or “List the open questions.”
              </li>
              <li>
                Read the answer. It uses only that note. If the note does not
                contain the answer, the response says so.
              </li>
            </ol>
          </section>

          <section id="media" className="mb-12 scroll-mt-28">
            <h2 className={headingClass}>Media and embeds</h2>

            <h3 className={subheadingClass}>Images</h3>
            <ol className={listClass}>
              <li>
                Upload a file, paste an image, drop it into the editor, or add
                an image URL.
              </li>
              <li>Click the image to resize it or add a caption.</li>
            </ol>

            <h3 className={subheadingClass}>Videos, social posts, and link previews</h3>
            <ol className={listClass}>
              <li>Open Media from the toolbar or the slash menu.</li>
              <li>Choose video, social embed, or link preview.</li>
              <li>Paste a YouTube, Vimeo, social post, or page URL.</li>
              <li>Use the remove button on a block to take it out of the note.</li>
            </ol>
          </section>

          <section id="organizing" className="mb-12 scroll-mt-28">
            <h2 className={headingClass}>Organizing notes</h2>

            <h3 className={subheadingClass}>Find a note</h3>
            <ol className={listClass}>
              <li>Open My Notes.</li>
              <li>Search titles, note text, and tags, or press Cmd/Ctrl + K.</li>
              <li>Sort by last updated, date created, or title, or filter by tag.</li>
            </ol>

            <h3 className={subheadingClass}>Pin, tag, copy, or delete</h3>
            <ol className={listClass}>
              <li>Pin a note so it stays at the top of the list.</li>
              <li>Add tags while writing or from the note details page.</li>
              <li>Duplicate a note when you want a copy to edit separately.</li>
              <li>
                Delete moves a note to Trash. Restore it later, or delete it
                forever.
              </li>
            </ol>
          </section>

          <section id="saving" className="mb-12 scroll-mt-28">
            <h2 className={headingClass}>Saving and backup</h2>

            <h3 className={subheadingClass}>Save a draft</h3>
            <ol className={listClass}>
              <li>Drafts autosave while you write.</li>
              <li>Press Cmd/Ctrl + S or click Save Note to keep the note.</li>
              <li>
                If you leave with unsaved changes, the app asks you to confirm
                first.
              </li>
            </ol>

            <h3 className={subheadingClass}>Download or print a note</h3>
            <ol className={listClass}>
              <li>Open a saved note and use Download for PDF or Word.</li>
              <li>
                In the editor, open Export to copy or download HTML or Markdown,
                download PDF or Word, or print the note.
              </li>
            </ol>

            <h3 className={subheadingClass}>Share a note</h3>
            <ol className={listClass}>
              <li>Open a saved note and click Share.</li>
              <li>Add one or more email addresses.</li>
              <li>Edit the message if you want, then click Share.</li>
              <li>
                The PDF downloads and your email app opens with the recipients
                and message. Attach the downloaded PDF to the email, then send
              </li>
            </ol>

            <h3 className={subheadingClass}>Export or import all notes</h3>
            <ol className={listClass}>
              <li>Open My Notes and click Actions.</li>
              <li>Choose Export notes to download a JSON backup.</li>
              <li>
                Choose Import notes, download the template if needed, then
                select a JSON file. Format errors are shown if the file cannot
                be imported.
              </li>
            </ol>
          </section>

          <section id="shortcuts" className="scroll-mt-28">
            <h2 className={headingClass}>Keyboard shortcuts</h2>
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
