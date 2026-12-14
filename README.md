# Smart Roster Management System

Plans, generates and validates monthly rosters across brands, processes and pods. The roster is produced by
deterministic, explainable logic, and mandatory client coverage is never silently broken.

**Stack:** React + TypeScript (Vite), Node + Express + TypeScript, JSON-file storage.

## Project structure
```
server/src
├── routes/        URL → controller mapping (roster, system, crud)
├── controllers/   thin HTTP handlers
├── services/      CRUD logic (cascades, leave sync) and roster payload
├── middleware/    error handling, collection guard
├── engine.ts      roster generator (weekly-off cost function)
├── validate.ts    conflict detection + coverage map
├── suggest.ts     ranked fixes for a coverage gap
├── rules.ts       operating calendar, required staff, who is working
└── seed.ts store.ts types.ts dates.ts
client/src
├── components/    DataManager, Section, RosterView, roster/* (Toolbar, Grid, Issues, Suggestions, QuickLeave)
├── lib/roster.ts  view scopes, labels, CSV export
└── api.ts types.ts styles.css App.tsx main.tsx
```

## Run locally
```bash
npm run install:all
npm run dev:server     # http://localhost:4000
npm run dev:client     # http://localhost:5173
```

## API
| Method | Path | Purpose |
|---|---|---|
| GET | `/api/data` | all master data |
| POST/PUT/DELETE | `/api/:collection[/:id]` | CRUD for pods, employees, brands, processes, assignments, leaves, holidays |
| POST | `/api/roster/generate` | generate a month `{month: "YYYY-MM"}` |
| GET | `/api/roster/:month` | roster + issues + coverage |
| PUT | `/api/roster/:month/cell` | manual edit (re-validated) |
| GET | `/api/roster/:month/suggestions?processId&date` | ranked fixes for a gap |
| POST | `/api/roster/:month/apply` | apply a suggestion |
| POST | `/api/reset` | reseed sample data |

## Deploy (Render / Railway, single service)
Build: `npm run build` · Start: `npm start` · Env: `PORT` (see `.env.example`). Express serves `client/dist`.
Storage is a JSON file that resets on redeploy; the sample dataset is re-seeded automatically.

## Demo script
1. Roster tab, month 2026-12, **Generate roster**. Look at the company view.
2. Switch to Brand / Process / Pod / Employee views.
3. Add a leave for **Kabir Singh** (sole employee, GlowSkin) on a working day, then **Add leave & re-validate**.
   Red coverage cells and an error appear instantly.
4. Click the red cell and read the ranked suggestions (move off, call in a colleague, temporary cover). Apply one.
5. Add a leave for **Aarav Mehta** (ShoeKart, 365 days): the backup keeps coverage, so no error.

## Assumptions
- One rest day per Monday–Sunday week. Month-edge fragments under 4 days need none.
- A closed day, holiday, leave or comp-off already counts as a rest day.
- Operating calendar (brand/process) is separate from an employee's schedule (status W/WO/H/L/C).
- Sole employees of 365-day brands get BACKUP floaters from the bench.
- Mandatory = min staffing per process (with per-weekday overrides). Soft = preferred weekly-off days and spreading offs.

## Tell us how you think
1. **Modelling.** Pod → Employees (pod lead is an employee). Brand → Processes (own calendar + min staff + weekday overrides).
   Assignment links Employee and Process (role PRIMARY/BACKUP), so many-to-many works. Leaves and holidays are separate tables.
   A roster is a grid employee × date → status.
2. **Generation and checking.** Base statuses come from leaves/comp-offs and closed days. Then each employee's weekly off is
   chosen per week with a cost function: 1000 per coverage shortfall (mandatory), small terms for preference and spreading
   offs. A separate validator recomputes coverage from the grid, so manual edits are checked by the same rules.
3. **Single vs multi-employee brands.** A single employee carries every process of the brand, so their weekly off
   on a 365-day brand is an inherent gap. Such brands get a bench backup. Multi-employee brands share load, with per-process
   minimums (for example 2 on CS, 1 on Sundays).
4. **Sole employee unavailable.** Coverage drops below the minimum, and a red ERROR names the brand/process/date and every
   assigned person's status. The suggestion engine ranks fixes: move a weekly off, call in someone (comp-off owed), or temporarily cover with a
   person who has spare capacity. Nothing is applied without the manager clicking Apply.
5. **Conflicts / insufficient staffing.** ERRORs (mandatory): coverage gaps, unassigned processes. WARNINGs (soft): missing
   weekly rest, preference violated, one person being the only cover on 3+ processes. Impossible rosters are still produced but
   clearly flagged, never silently.
6. **Automation vs human control.** Automated: base statuses, weekly-off placement, coverage maths, validation, ranked fixes.
   Human: approving leaves, applying fixes, regeneration, final publishing. Staffing trade-offs involve people and clients.
7. **Doubling the team.** Move to Postgres with indexes, replace the greedy generator with CP-SAT/OR-Tools (global optimum, fairness
   constraints), generate per pod in parallel, add auth and roles (pod lead vs ops manager), and paginate or virtualise the grid.
8. **One more week.** Incremental regeneration that keeps manual edits, fair weekend rotation across months, an approval
   workflow with notifications, shift timings, plus tests for the engine.