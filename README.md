# KanbanPocket — Your Workflows, Wherever You Go

KanbanPocket is a lightweight, portable, and local-first Kanban task manager built with vanilla HTML, CSS, and JavaScript.

It supports customizable workflows, reusable templates, and browser-local storage without requiring a backend, account, or external dependencies.

Designed with simplicity and portability in mind, KanbanPocket aims to make task management accessible anywhere, with future plans for optional cloud storage and cross-device synchronization.

🔗 Try it here: [https://reyniel26.github.io/kanbanpocket/](https://reyniel26.github.io/kanbanpocket/)

## Features

- Create multiple independent Kanban boards.
- Add, edit, delete, and move tasks using drag-and-drop or a stage dropdown.
- Track priorities, due dates, notes, tags, and per-task checklists with completion progress.
- View task details and check or uncheck checklist items with immediate autosave.
- Reuse saved tags across boards with type-ahead suggestions and multiple tag chips.
- Reorder tasks by dragging above or below other cards, or using the up/down buttons.
- Sort each board by manual order, priority, due date, or title.
- Monitor total, open, overdue, and completed tasks.
- Search and filter tasks by priority and due date.
- Create reusable workflow templates with custom stages and stage ordering.
- Create reusable task templates with title and notes formats and preloaded checklist items.
- Duplicate existing tasks into independent, editable drafts.
- Automatically save changes using browser `localStorage`.
- Export and import complete workspaces or individual boards as JSON.
- Use the responsive interface on desktop and mobile browsers.

## Getting started

1. Download [index.html](./index.html) from this repository.
2. Open the file in a modern browser such as Chrome or Edge.
3. Create a board, select a workflow template, and start adding tasks.

No installation, build command, or internet connection is required once the HTML file is downloaded.

## Workflow templates

| Template | Stages |
| --- | --- |
| Basic Kanban | To do → In progress → Done |
| Software development | Backlog → Ready → Development → Code review → Testing → Deployed |
| Data engineering | Requirements → Data mapping → Development → Unit testing → UAT → Production |
| Freelance projects | Inquiry → Proposal → Approved → In progress → Client review → Delivered |
| Event planning | Ideas → Planning → Preparation → Ready → Completed |
| Content creation | Ideas → Drafting → Editing → Scheduled → Published |

To create your own, open **Workflow templates → New custom template**, name the template, and add or reorder its stages. You can also customize a copy of a built-in template or save an existing board's workflow as a template.

The final stage is treated as completed. Each board maintains its own workflow, so editing a template does not change existing boards.

## Task templates and duplication

Open **Task templates** in the sidebar to create, edit, delete or use templates across your boards.

- Give each template a name, title format, notes format, and any checklist items you want preloaded. Title and notes formats are plain text, so placeholders such as `[project]` can be filled in manually.
- When adding a task, choose a task template to fill its title, notes and checklist. Selecting another template after entering content asks for confirmation before replacing these three fields. The selected stage, priority, due date and tags are unchanged.
- Use **Save as task template** from a task's View dialog to reuse its title, notes and checklist. Template checklists start unchecked; editing or deleting a template never changes existing tasks.
- Use the copy icon on a card, or **Duplicate task** from its View dialog, to open an independent new-task draft. Its title ends in `(copy)`; notes, priority, stage, due date and tags are copied, while checklist items receive new IDs and start unchecked. Review or change the draft before creating it. Cancelling never creates a task.

## Task checklists and ordering

- In **Add task** or **Edit**, add checklist items, mark them complete, or remove them before saving.
- Each task card displays its checklist completion progress. Use **View** to check or uncheck items and save immediately, or **Edit** to add, rename, or remove items. Other task fields remain read-only in View mode.
- Checklists are optional reminders; incomplete items do not prevent a task from moving to another stage.
- In **Sort: Manual**, drag a card above or below another card, or use its up/down buttons (including on touch devices). Dropping onto empty column space moves the task to the end of that stage.
- Other sort modes change the display only; switch back to manual to restore your custom order. The sort preference is saved per board. With filters active, reorder relative to visible cards.

## Reusable tags

- Type a tag and press Enter or **Add tag**, or choose an existing suggestion as you type.
- Add multiple tags to a task; remove any selected tag with its × button. Duplicates are prevented regardless of capitalization.
- Tags are remembered across all boards once the task is saved, including after removal from a task. Existing comma-separated tags are automatically carried into the library.
- The original 200-character total task tag limit and comma-separated backup field are retained. Workspace exports include the tag library; individual board exports include that board's task tags.

## Import, export, and storage

Open **Import / export** in the sidebar.

- **Export workspace:** Save all boards, tasks, workflow templates, task templates, and remembered tags in one JSON file.
- **Export current board:** Save the active board, including its workflow and tasks.
- **Import JSON:** Import a board as a new board, or restore a full workspace after confirming replacement of existing data.

Export a backup before clearing browser storage or replacing a workspace. Existing v1.0.1 workspaces and JSON backups are supported; older tasks get empty checklists and boards default to manual sorting. New exports include checklists, manual order, the remembered tag library, and task templates. Older workspaces default to an empty task template library. Individual board exports contain task data but not the workspace-wide task template library. Opening a new backup in older versions may discard new fields.

Task data is stored in the current browser profile and is not automatically synchronized across devices. Storage behavior for local HTML files may vary by browser; moving the file or opening a hosted copy may result in a separate workspace. JSON exports are not encrypted.

## Tech stack

- HTML5
- CSS3
- Vanilla JavaScript
- Web Storage API (`localStorage`)
- JSON File API for import and export

## Project structure

```text
kanbanpocket/
├── index.html  # Complete application
├── README.md   # Documentation
└── tests/      # Model and optional browser regression tests
```

## Verification

Run the dependency-free model regression tests (Node.js 18+ recommended):

```sh
node tests/model.test.cjs
```

The model tests cover existing functionality, legacy data migration, checklist validation and persistence, manual order, visual sorting, task view autosave, reusable tag suggestions, task template CRUD, and duplication. An optional Playwright browser regression test is also included:

```sh
npm install --no-save playwright
npx playwright install chromium
node tests/kanban.test.cjs
```

Set `CHROMIUM_PATH` to use an existing Chromium binary. The browser test requires a working Chromium installation; it is separate from the application, which remains dependency-free.

## Feedback

Suggestions and bug reports are welcome through GitHub Issues.
