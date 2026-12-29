# KanbanPocket — Your Workflows, Wherever You Go

KanbanPocket is a lightweight, portable, and local-first Kanban task manager built with vanilla HTML, CSS, and JavaScript.

It supports customizable workflows, reusable templates, and browser-local storage without requiring a backend, account, or external dependencies.

Designed with simplicity and portability in mind, KanbanPocket aims to make task management accessible anywhere, with future plans for optional cloud storage and cross-device synchronization.

🔗 Try it here: [reyniel26.github.io/offline_task_monitoring](https://reyniel26.github.io/offline_task_monitoring/)

## Features

- Create multiple independent Kanban boards.
- Add, edit, delete, and move tasks using drag-and-drop or a stage dropdown.
- Track priorities, due dates, notes, and tags.
- Monitor total, open, overdue, and completed tasks.
- Search and filter tasks by priority and due date.
- Create reusable workflow templates with custom stages and stage ordering.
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

## Import, export, and storage

Open **Import / export** in the sidebar.

- **Export workspace:** Save all boards, tasks, and custom templates in one JSON file.
- **Export current board:** Save the active board, including its workflow and tasks.
- **Import JSON:** Import a board as a new board, or restore a full workspace after confirming replacement of existing data.

Export a backup before clearing browser storage or replacing a workspace.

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
└── README.md                  # Documentation
```

## Verification

The initial version passed JavaScript model checks covering task movement, completion tracking, template independence, workflow migration, backup round-tripping, and invalid import rejection. Full live-browser interaction testing remains pending.

## Feedback

Suggestions and bug reports are welcome through GitHub Issues.
