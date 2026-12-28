# TaskFlow

**A calmer place to get things done.**

TaskFlow is a responsive, local-first task manager built with React, TypeScript and Vite. It helps you plan the day, keep projects visible, and track progress without creating an account or sending task content to a server.

![TaskFlow CI](https://github.com/amxn00/TaskFlow/actions/workflows/ci.yml/badge.svg)

## Features

- **Daily overview:** due-today, overdue, completed and completion-rate summaries.
- **Task capture:** title, description, project, priority and due date.
- **Useful views:** Today, Upcoming, All tasks and Completed.
- **Find your work:** search task titles, descriptions and project names.
- **Prioritize:** high, medium and low priority with clear visual labels.
- **Progress feedback:** completion counts and a lightweight progress indicator.
- **Google Calendar handoff:** export unfinished dated tasks as an iCalendar file and import it into Google Calendar.
- **Local-first privacy:** tasks stay in browser local storage; no account or API key is required.
- **Responsive UI:** desktop sidebar and compact mobile layout.
- **Accessible interactions:** keyboard focus states, labelled controls and reduced-motion support.
- **Resilient storage:** versioned key, runtime record validation and graceful handling of corrupt or unavailable storage.

## Run locally

Requirements: Node.js 20 or newer.

```bash
git clone https://github.com/amxn00/TaskFlow.git
cd TaskFlow
npm install
npm run dev
```

Open the local URL printed by Vite.

## Scripts

```bash
npm run dev        # start local development server
npm run typecheck  # TypeScript validation
npm test           # run unit tests
npm run build      # production build
npm run preview    # preview production output
```

## Google Calendar

TaskFlow includes a standards-based `.ics` export. Select **Export calendar** in the app, then import `taskflow-calendar.ics` in Google Calendar under Settings → Import & export.

This is a one-time snapshot, not a live two-way sync. A real sync would require a Google Cloud OAuth client, Calendar API enablement, a consent screen and secure server-side token handling. No OAuth secret is placed in frontend code. See [Google Calendar integration](docs/google-calendar.md).

## Privacy and security

- Task records are stored in the current browser profile using the `taskflow:v1` key.
- There is no TaskFlow backend, analytics SDK, tracking pixel or authentication flow.
- React renders user-entered text as text; no HTML injection sink is used.
- Storage input is validated before it is used.
- Do not store passwords, financial account details or other secrets in task descriptions.
- Dependency updates and CI checks are automated.

See [SECURITY.md](SECURITY.md) for the security policy.

## Tech stack

React 18 · TypeScript · Vite · Lucide · Vitest · CSS

## Project structure

```text
src/
  App.tsx              Main workspace UI and task interactions
  main.tsx             React entry point
  styles.css           Responsive visual system
  lib/
    tasks.ts           Task model, validation, persistence and calendar export
    tasks.test.ts      Unit tests for core behavior
docs/
  google-calendar.md   Calendar export and future OAuth notes
.github/
  workflows/ci.yml     Typecheck, tests and production build
  dependabot.yml       Weekly dependency updates
```

## Roadmap

- [ ] Editable project labels and custom project creation
- [ ] Drag-and-drop task ordering
- [ ] Recurring tasks and reminders
- [ ] Optional encrypted backup / restore
- [ ] Optional account sync only when a secure backend is configured

## License

MIT — see [LICENSE](LICENSE).
