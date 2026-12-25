export type NoteTemplate = {
  id: string;
  name: string;
  description: string;
  title: string;
  tags: string[];
  content: string;
};

const table = (headers: string[], rows: string[][]) => {
  const head = `<tr>${headers.map((cell) => `<th>${cell}</th>`).join("")}</tr>`;
  const body = rows
    .map((row) => `<tr>${row.map((cell) => `<td>${cell}</td>`).join("")}</tr>`)
    .join("");

  return `<div class="ql-table-embed"><table>${head}${body}</table></div>`;
};

export const NOTE_TEMPLATES: NoteTemplate[] = [
  {
    id: "quote",
    name: "Quote",
    description: "A client quote with intro text, a pricing table, and terms.",
    title: "Quote",
    tags: ["quote", "pricing"],
    content: [
      "<h2>Quote</h2>",
      "<p>Prepared for: Client name</p>",
      "<p>Date: </p>",
      "<p>Thank you for the opportunity to quote this work. The prices below cover the items listed and are valid for 30 days.</p>",
      "<h3>Pricing</h3>",
      table(
        ["Item", "Description", "Qty", "Unit price", "Total"],
        [
          ["Discovery", "Kickoff call and requirements", "1", "$0.00", "$0.00"],
          ["Delivery", "Main work for this quote", "1", "$0.00", "$0.00"],
          ["Support", "Follow-up after delivery", "1", "$0.00", "$0.00"],
        ]
      ),
      "<p><strong>Subtotal:</strong> $0.00</p>",
      "<p><strong>Tax:</strong> $0.00</p>",
      "<p><strong>Total:</strong> $0.00</p>",
      "<h3>Terms</h3>",
      "<ul>",
      "<li>50% deposit to begin, balance due on delivery.</li>",
      "<li>This quote does not include work outside the items above.</li>",
      "<li>Please reply to accept this quote.</li>",
      "</ul>",
    ].join(""),
  },
  {
    id: "meeting-notes",
    name: "Meeting notes",
    description: "Capture attendees, discussion, decisions, and follow-ups.",
    title: "Meeting notes",
    tags: ["meeting"],
    content: [
      "<h2>Meeting notes</h2>",
      "<p><strong>Date:</strong> </p>",
      "<p><strong>Attendees:</strong> </p>",
      "<h3>Agenda</h3>",
      "<ul><li>Topic one</li><li>Topic two</li></ul>",
      "<h3>Discussion</h3>",
      "<p>Notes from the conversation.</p>",
      "<h3>Decisions</h3>",
      "<ul><li>Decision one</li></ul>",
      "<h3>Actions</h3>",
      '<ul data-checked="false"><li data-checked="false">Follow-up task</li></ul>',
    ].join(""),
  },
  {
    id: "project-plan",
    name: "Project plan",
    description: "Outline a goal, milestones, owners, and risks.",
    title: "Project plan",
    tags: ["project", "planning"],
    content: [
      "<h2>Project plan</h2>",
      "<p><strong>Goal:</strong> What this project should achieve.</p>",
      "<p><strong>Owner:</strong> </p>",
      "<h3>Milestones</h3>",
      table(
        ["Milestone", "Owner", "Due date", "Status"],
        [
          ["Kickoff", "", "", "Not started"],
          ["First draft", "", "", "Not started"],
          ["Review", "", "", "Not started"],
          ["Launch", "", "", "Not started"],
        ]
      ),
      "<h3>Risks</h3>",
      "<ul><li>Risk and how you will handle it</li></ul>",
      "<h3>Next steps</h3>",
      '<ul data-checked="false"><li data-checked="false">First next step</li></ul>',
    ].join(""),
  },
  {
    id: "daily-journal",
    name: "Daily journal",
    description: "A simple daily page for highlights, notes, and tomorrow.",
    title: "Daily journal",
    tags: ["journal"],
    content: [
      "<h2>Daily journal</h2>",
      "<p><strong>Date:</strong> </p>",
      "<h3>Highlights</h3>",
      "<ul><li>What went well today</li></ul>",
      "<h3>Notes</h3>",
      "<p>Anything you want to remember.</p>",
      "<h3>Grateful for</h3>",
      "<ul><li></li></ul>",
      "<h3>Tomorrow</h3>",
      '<ul data-checked="false"><li data-checked="false">One thing to do tomorrow</li></ul>',
    ].join(""),
  },
  {
    id: "task-list",
    name: "Task list",
    description: "A checklist for today’s work, with priorities and notes.",
    title: "Task list",
    tags: ["tasks"],
    content: [
      "<h2>Task list</h2>",
      "<p><strong>Focus:</strong> The main outcome for this list.</p>",
      "<h3>Today</h3>",
      '<ul data-checked="false">',
      '<li data-checked="false">Priority task</li>',
      '<li data-checked="false">Second task</li>',
      '<li data-checked="false">Third task</li>',
      "</ul>",
      "<h3>Later</h3>",
      '<ul data-checked="false"><li data-checked="false">Task to park for later</li></ul>',
      "<h3>Notes</h3>",
      "<p>Context, blockers, or reminders.</p>",
    ].join(""),
  },
];

export const getNoteTemplate = (id?: string | null) =>
  NOTE_TEMPLATES.find((template) => template.id === id) || null;
