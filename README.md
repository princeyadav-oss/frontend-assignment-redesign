# StudioOS — Production Work Dashboard--> https://polite-taiyaki-1e7e23.netlify.app

A redesigned production studio work tracker that helps teams identify urgent work, track blocked jobs, and understand daily workload at a glance.

## Project Overview

StudioOS redesigns the original "All Work" screen, which contained 50 jobs across 5 clients. In the original interface, every job had similar visual importance, making overdue and blocked work difficult to identify.

The redesigned dashboard prioritizes important information and makes everyday work easier to manage.

## The 3 Key Questions

A person opening this dashboard at 10 AM should be able to answer:

1. **What work is overdue?** — Quickly identify late jobs that need attention.
2. **What is blocked?** — Find jobs that cannot move forward.
3. **What needs attention today?** — Identify jobs due today and track overall progress.

## Design Decisions

- Added priority-focused summary cards for overdue, blocked, due-today, and completion metrics.
- Organized work into a structured table instead of giving every item equal visual weight.
- Added search, status, client, and priority filters.
- Added sorting options to help users find important work faster.
- Moved client navigation into the sidebar.
- Added light and dark themes.
- Added responsive layouts for laptop, tablet, and mobile screens.

## Features

- Real JSON data loaded from the `data/` directory.
- Search across work items.
- Filter by status, client, and priority.
- Sort by due date, priority, and title.
- Overdue and due-today identification.
- Blocked work tracking.
- Light and dark themes.
- Normal, empty, and overloaded demo states.
- Responsive interface.

## Tech Stack

- HTML5
- CSS3
- Vanilla JavaScript
- JSON
- Google Fonts

## Project Structure

```text
frontend-assignment-redesign/
│
├── index.html
├── styles.css
├── app.js
│
├── data/
│   ├── work-items.json
│   └── people-and-clients.json
│
├── docs/
│
└── README.md
```

## Run Locally

Clone the repository:

```bash
git clone https://github.com/princeyadav-oss/frontend-assignment-redesign.git
```

Open the project directory:

```bash
cd frontend-assignment-redesign
```

Start a local server:

```bash
npx serve .
```

Open the local URL shown in your terminal.

## AI Tool Usage

AI tools were used as development assistance for brainstorming dashboard layout improvements, refining UI styling, and debugging implementation issues. The project was tested locally and the implementation was reviewed during development.

## Data

The dashboard reads the original JSON files:

- `data/work-items.json`
- `data/people-and-clients.json`

No additional data fields were introduced.

## Repository

[GitHub Repository](https://github.com/princeyadav-oss/frontend-assignment-redesign)

---

**Built as a frontend redesign assignment — StudioOS Production Work Dashboard.**