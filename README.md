# Smart Roster Management System

A browser-based tool that lets an operations manager plan, generate, validate and manage **monthly rosters** across
multiple brands, processes and pods. The aim is to solve the scheduling problem, not to digitise a spreadsheet:
every brand's required coverage is checked on every required day, and anything that cannot be satisfied is
**flagged and explained**, never silently hidden.

- **Live app:** `<your deployed URL>`
- **Demo video:** `<your video link>`
- **Author:** Suryansh · [LinkedIn](https://www.linkedin.com/in/suryansh-singh-7454a036a) · [GitHub](https://github.com/suryanshsingh-1275)

## Features
- Central database of employees, brands, processes, pods, pod leads and assignments, all editable in the UI (no code changes).
- Per-process operating calendars: **365 days**, **daily except public holidays**, **Sundays + holidays off**.
- Minimum staffing per process, with per-weekday overrides (for example 2 on weekdays, 1 on Sundays).
- Leaves, comp-offs, public holidays, employee preferred weekly-off days.
- One-click monthly roster generation for the whole team.
- Views at company, pod, brand, process and employee level, with live coverage rows (`have/required`) per process per day.
- Conflict detection split into **mandatory errors** and **soft warnings**.
- Manual cell editing with instant re-validation.
- Change handling: a leave added after generation updates the roster and shows the resulting gap immediately.
- Ranked fix suggestions for any coverage gap (move a weekly off, call in a colleague, temporary cover) that the manager applies with one click.
- CSV export.

## Tech stack
| Layer | Technology |
|---|---|
| Frontend | React 18, TypeScript, Vite |
| Backend | Node.js, Express, TypeScript (run with `tsx`) |
| Database | MongoDB with Mongoose |
| Pattern | Routes → Controllers → Services → Models |

## Project structure
```
smart-roster/
├── package.json                 root scripts (install, build, start)
├── docs/APPROACH.md             short approach note
├── server/
│   ├── .env.example
│   └── src/
│       ├── index.ts             entrypoint: connect DB, seed, listen
│       ├── app.ts               express app (API + serves built client)
│       ├── config/db.ts         mongoose.connect
│       ├── models/index.ts      Mongoose schemas (validation, enums, unique indexes)
│       ├── routes/              URL → controller mapping
│       ├── controllers/         thin HTTP handlers
│       ├── services/            data loading/seeding, CRUD (cascades, leave sync), roster payload
│       ├── middleware/          error handling, collection guard
│       ├── utils/               asyncHandler, uid
│       ├── engine.ts            roster generator (weekly-off cost function)
│       ├── validate.ts          conflict detection + coverage map
│       ├── suggest.ts           ranked fixes for a coverage gap
│       ├── rules.ts             operating calendar, required staff, who is working
│       └── seed.ts types.ts dates.ts
└── client/
    └── src/
        ├── App.tsx              Roster / Setup tabs
        ├── api.ts types.ts styles.css main.tsx
        ├── lib/roster.ts        view scopes, labels, CSV export
        └── components/
            ├── DataManager.tsx  setup screens
            ├── Section.tsx      generic inline-editable CRUD table
            ├── RosterView.tsx   composes the roster screen
            └── roster/          Toolbar, RosterGrid, IssuesPanel, SuggestionsPanel, QuickLeave
```

## Run locally

**Prerequisites:** Node 18+, and MongoDB (local, or a free MongoDB Atlas cluster).

```bash
# 1. install dependencies
npm run install:all

# 2. configure the server
cp server/.env.example server/.env      # Windows PowerShell: Copy-Item server\.env.example server\.env
# edit server/.env and set MONGODB_URI

# 3. start the API (terminal 1)
npm run dev:server        # http://localhost:4000

# 4. start the UI (terminal 2)
npm run dev:client        # http://localhost:5173
```

On the first run the server seeds the sample dataset into MongoDB automatically.
The **Reset sample data** button in the header restores it at any time.

### Environment variables (`server/.env`)
| Variable | Purpose | Example |
|---|---|---|
| `PORT` | API port | `4000` |
| `MONGODB_URI` | MongoDB connection string | `mongodb://127.0.0.1:27017` or an Atlas `mongodb+srv://...` URI |
| `MONGODB_DB` | Database name | `roster` |

## Deploy (Render, single service)
Express serves the built React app, so one web service is enough.

1. Create a free **MongoDB Atlas** cluster. Under **Network Access**, allow `0.0.0.0/0`. Copy the connection string.
2. In the root `package.json`, make sure `install:all` installs dev dependencies too (the client build needs Vite):
   ```json
   "install:all": "npm --prefix server install && npm --prefix client install --include=dev"
