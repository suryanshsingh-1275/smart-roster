# Smart Roster Management System

A browser-based tool that lets an operations manager **plan, generate, validate and manage monthly rosters** across
multiple brands, processes and pods. It solves the scheduling problem rather than digitising a spreadsheet: every
brand's required coverage is checked on every required day, and anything that cannot be satisfied is **flagged and
explained**, never silently hidden.

| | |
|---|---|
| **Live app** | `<your deployed URL>` |
| **Demo video (3–5 min)** | `<your video link>` |
| **GitHub** | https://github.com/suryanshsingh-1275/smart-roster |
| **Author** | Suryansh · [LinkedIn](https://www.linkedin.com/in/suryansh-singh-7454a036a) |

## Approach in brief
Each brand/process has an operating calendar and a minimum staffing level, and each employee has a daily status
(working, weekly off, closed day, leave, comp-off). A deterministic generator places weekly offs using a cost function in which
breaking mandatory client coverage always outweighs any preference. A separate validator recomputes coverage from the
stored roster, so generated rosters and manual edits are checked by the same rules, and every gap comes with ranked,
explainable fixes that the manager chooses to apply.

## Features
- Central database of employees, brands, processes, pods, pod leads and assignments, all editable in the UI with no code changes.
- Per-process operating calendars: **365 days**, **daily except public holidays**, **Sundays + holidays off**.
- Minimum staffing per process, with per-weekday overrides (for example 2 on weekdays, 1 on Sundays).
- Leaves, comp-offs, public holidays and employee preferred weekly-off days.
- One-click monthly roster generation for the whole team.
- Five views: **company, pod, brand, process, employee**, with live coverage rows (`have/required`) per process per day.
- Conflict detection split into **mandatory errors** and **soft warnings**.
- Manual cell editing with instant re-validation.
- Change handling: a leave added after generation updates the roster and shows the resulting gap immediately.
- Ranked fix suggestions for any coverage gap (move a weekly off, call in a colleague, temporary cover), applied with one click.
- CSV export (opens in Excel and Google Sheets).

## Tech stack
| Layer | Technology |
|---|---|
| Frontend | React 18, TypeScript, Vite |
| Backend | Node.js, Express, TypeScript (run with `tsx`) |
| Database | MongoDB with Mongoose |
| Pattern | Routes → Controllers → Services → Models |

## Setup and run locally

**Prerequisites:** Node 18+, and MongoDB (local install, or a free MongoDB Atlas cluster).

```bash
# 1. install dependencies for server and client
npm run install:all

# 2. create the server env file from the template
cp server/.env.example server/.env        # PowerShell: Copy-Item server\.env.example server\.env
#    then edit server/.env and set MONGODB_URI

# 3. start the API (terminal 1)
npm run dev:server                        # http://localhost:4000

# 4. start the UI (terminal 2)
npm run dev:client                        # http://localhost:5173
```
Expected server output:
```
MongoDB connected (127.0.0.1/roster)
Seeded sample data
Roster API on http://localhost:4000
```
The sample dataset is seeded automatically on first start. The **Reset sample data** button in the header restores it at any time.

### Environment variables (`server/.env`, template in `server/.env.example`)
| Variable | Purpose | Example |
|---|---|---|
| `PORT` | API port | `4000` |
| `MONGODB_URI` | MongoDB connection string | `mongodb://127.0.0.1:27017` or an Atlas `mongodb+srv://...` URI |
| `MONGODB_DB` | Database name | `roster` |

### Checks
```bash
cd server && npm run typecheck     # no output = OK
cd client && npm run build         # type-checks and builds the UI
```

## Deployment (Render, single service)
Express serves the built React app, so one web service is enough.

1. Create a free **MongoDB Atlas** cluster. Under **Network Access**, allow `0.0.0.0/0`. Copy the connection string.
2. In the root `package.json`, `install:all` must also install dev dependencies (the client build needs Vite):
   ```json
   "install:all": "npm --prefix server install && npm --prefix client install --include=dev"
   ```
3. On Render, create a **Web Service** from the GitHub repo:
   - **Build command:** `npm run build`
   - **Start command:** `npm start`
   - **Environment:** `MONGODB_URI`, `MONGODB_DB=roster` (Render supplies `PORT`)
4. Open the URL. The sample data is seeded on the first start.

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
│       ├── services/            data load/seed/reset, CRUD (cascades, leave sync), roster payload
│       ├── middleware/          error handling, collection guard
│       ├── utils/               asyncHandler, uid
│       ├── engine.ts            roster generator (weekly-off cost function)
│       ├── validate.ts          conflict detection + coverage map
│       ├── suggest.ts           ranked fixes for a coverage gap
│       ├── rules.ts             operating calendar, required staff, who is working
│       └── seed.ts types.ts dates.ts
└── client/src
    ├── App.tsx                  Roster / Setup tabs
    ├── api.ts types.ts styles.css main.tsx
    ├── lib/roster.ts            view scopes, labels, CSV export
    └── components/
        ├── DataManager.tsx      setup screens
        ├── Section.tsx          generic inline-editable CRUD table
        ├── RosterView.tsx       composes the roster screen
        └── roster/              Toolbar, RosterGrid, IssuesPanel, SuggestionsPanel, QuickLeave
```

## Data model
```
Pod ──< Employee >──< Assignment >── Process >── Brand
            │             (role: PRIMARY | BACKUP)
            └──< Leave (LEAVE | COMP_OFF)
Holiday (company-wide dates)
Roster (one document per month): cells[employeeId][date] = W | WO | H | L | C
```
| Collection | Key fields |
|---|---|
| `pods` | name, leadId |
| `employees` | name, podId, preferredOff (weekday numbers, 0 = Sunday) |
| `brands` | name |
| `processes` | brandId, name, calendar, minStaff, minStaffByWeekday |
| `assignments` | employeeId, processId, role (unique per pair) |
| `leaves` | employeeId, date, type (unique per employee per day) |
| `holidays` | date, name |
| `rosters` | month (unique), cells, overrides, generatedAt |

Roster statuses: **W** working · **WO** weekly off · **H** closed day or holiday for all of the employee's processes · **L** leave · **C** comp-off.

The brand/process **operating calendar** is deliberately separate from an **employee's schedule**: a process can be open on a
Sunday while a given employee is off.

## API
| Method | Path | Purpose |
|---|---|---|
| GET | `/api/data` | all master data |
| POST / PUT / DELETE | `/api/:collection[/:id]` | CRUD for pods, employees, brands, processes, assignments, leaves, holidays |
| POST | `/api/roster/generate` | generate a month, body `{ "month": "YYYY-MM" }` |
| GET | `/api/roster/:month` | roster + issues + coverage |
| PUT | `/api/roster/:month/cell` | manual edit (re-validated) |
| GET | `/api/roster/:month/suggestions?processId&date` | ranked fixes for a gap |
| POST | `/api/roster/:month/apply` | apply a suggestion |
| POST | `/api/reset` | reseed sample data |

## How the scheduling works
1. **Base status** for every employee and day: leave / comp-off, `H` if all of their processes are closed that day, otherwise `W`.
2. **Weekly offs:** one rest day per Monday–Sunday week. A closed day, holiday, leave or comp-off already counts as that week's rest day.
   For each remaining employee-week, every candidate day gets a cost:
   - **+1000 per missing person** on any required process (mandatory coverage always dominates)
   - +3 per colleague on the same process already off, and +2 per employee already off that day (spreads offs fairly)
   - −5 if it matches the employee's preferred day (soft preference)
3. Employees are placed in order: primary owners first, unassigned staff next, bench backups last, so backups can avoid the days their primaries are off.
4. **Validation** runs separately on the stored grid, so generated rosters and manual edits are checked by the same rules.

### Issues reported
| Severity | Type | Meaning |
|---|---|---|
| ERROR | `COVERAGE_GAP` | fewer people working than required on an operating day |
| ERROR | `UNASSIGNED_PROCESS` | a process has nobody assigned |
| WARNING | `MISSING_OFF` | an employee has no rest day in a week |
| WARNING | `PREFERENCE` | weekly off is not on a preferred day |
| WARNING | `OVERLOAD` | one person is the only cover for 3+ processes on one day |

### Fix suggestions for a gap
| Type | Meaning |
|---|---|
| `MOVE_OFF` | an assigned employee who is on weekly off works instead, and their off moves to the least harmful day that week |
| `CALL_IN` | someone on weekly off or a closed day is called in (a comp-off is owed) |
| `REASSIGN` | someone already working, whose own processes stay covered, temporarily covers the gap |

Same-pod and BACKUP employees rank first. Nothing is applied until the manager clicks **Apply**.

## Sample dataset
- **32 employees** in 4 pods; each pod has a lead who has no brand assignments.
- **20 brands:** 16 single-resource brands (80%) where one employee handles every process, and 4 multi-employee brands:
  - **VelvetCart:** 3 employees on separate processes (CS, ACC, NDR); the ACC owner also backs up CS
  - **MetroMart:** CS needs 2 people on weekdays and 1 on Sundays, staffed by 3; overlapping Retention coverage
  - **BloomBeauty:** 2 employees on separate processes
  - **DashDrive:** 2 employees sharing CS, one of whom also owns ACC
- **2 bench backup employees** cover the CS process of the 8 single-employee, 365-day brands. Single-employee brands that are closed on
  Sundays get a natural weekly rest day instead.
- Mixed operating calendars, 4 public holidays, and one sample leave that a backup covers.

## Demo walkthrough
1. **Setup tab:** browse employees, processes (calendars, minimum staff) and assignments.
2. **Roster tab**, month `2026-12`, click **Generate roster**. The banner reads *All mandatory coverage requirements are met* (0 errors).
3. Switch to **Brand** views: *ShoeKart* (365-day support kept covered by a backup), *GlowSkin* (one employee, no backup), *MetroMart* (minimum 2 staff, 1 on Sundays). Then try the Pod, Process and Employee views. On 25 December, 365-day processes stay open while the others close.
4. **Handle a change:** in *Quick change*, add a **Leave** for **Diya Shah** (sole GlowSkin employee, no backup) on `2026-12-08`. Two red coverage errors appear (CS and NDR), each naming Diya and her status.
5. Click a red cell, read the ranked suggestions and **Apply** one. The gap closes.
6. Add a leave for **Kabir Singh** (UrbanThread, has a backup) on `2026-12-09`: **no new error**, because the backup covers him.
7. Edit a cell manually and watch the validator react, then **Export CSV**.

## Assumptions
- One rest day per Monday–Sunday week. Month-edge fragments shorter than 6 days need none (the adjoining month's roster covers them).
- A closed day, public holiday, leave or comp-off counts as that week's rest day.
- Sole employees of brands that are open 7 days are paired with bench `BACKUP` employees; otherwise their weekly off is an unavoidable, flagged gap.
- **Mandatory** constraints are the minimum staffing rules. **Soft** constraints are preferred days off and the spreading of offs.
- No shift timings: a day is either worked or not.
- Public holidays apply company-wide, and employees can be reassigned across brands in the same pod or across pods.
- Weekly offs are decided per week by the generator; a fixed weekly-off day per employee is not configurable (only a preferred day).

## Requirements coverage
| Assignment requirement | Status |
|---|---|
| 30+ employees, multiple brands/pods/processes, pod leads, multi-brand employees | Done (32 employees, 20 brands, 4 pods, 2 multi-brand backups) |
| Realistic mix: ~80% single-resource brands, others with 2–3 people, shared processes | Done |
| Add / edit / remove assignments without code changes | Done (Setup tab) |
| 365-day, holidays-off and Sundays-off calendars; per-process and per-day minimum staffing | Done |
| Operating calendar separate from employee schedule | Done |
| Monthly generation using calendars, assignments, weekly offs, holidays, leaves, comp-offs, minimums, preferences | Done |
| Conflict explanation instead of silently invalid rosters | Done |
| Coverage gaps, understaffing, leave/off versus coverage, preference violations | Done |
| Mandatory versus preference distinction | Done (errors vs warnings, cost weighting) |
| Company, pod, brand, process and employee views | Done |
| Manual edits with validation | Done |
| Handling a change after generation, with a possible resolution | Done (leave + ranked fixes) |
| Different weekly-off patterns for employees on one brand | Partial: staggered automatically, plus preferred days; no fixed per-employee day |
| Approved comp-offs | Partial: comp-off is a leave type; no approval status or automatic accrual |
| Overlapping responsibilities / incompatible shifts | Partial: overload warning only; the model has no shifts |
| Optional: preferences, backup recommendations, CSV export, dynamic brands/pods/processes | Done |
| Optional: fairness | Partial: offs are spread across the week; no cross-month rotation |
| Optional: alternative plan comparison, approval workflow, notifications, AI explanations, auto-regeneration | Not built |

## Tell us how you think

**1. How did you model employees, brands, processes, pods and their relationships?**
A pod groups employees and has a lead (itself an employee). A brand owns processes, and each process carries its own operating
calendar, minimum staffing and optional per-weekday overrides. An *assignment* links an employee to a process with a role
(PRIMARY or BACKUP), so many-to-many works: one employee on several processes or brands, several employees on one process.
Leaves, comp-offs and holidays are separate collections. A roster is a month-level grid of employee × date → status.
Pods and brands are independent hierarchies, because a pod's employees can work for many brands.

**2. How does the system generate a roster and determine whether it satisfies the required constraints?**
It starts from leave and closed-day statuses, then places each employee's weekly off week by week using a cost function in which a
coverage shortfall costs 1000 and preferences and fairness cost single digits, so mandatory coverage always wins.
A separate validator recomputes `have/required` for every process and day from the stored grid and emits errors and warnings.
Generation and validation share the same rule functions (`rules.ts`), and manual edits go through the same validator.

**3. How did you handle single-resource brands versus brands with multiple employees?**
A single employee owns every process of their brand, so any day off for them is a potential total gap. Their weekly off falls on a
day the brand is closed when possible; brands open seven days get a bench backup. Multi-employee brands share the load: each
process has its own minimum, off days are staggered across colleagues (the crowding penalty), and shared processes need several people at once.

**4. What happens when an employee who manages all processes for a brand is unavailable on a required working day?**
Coverage drops below the minimum, so a red ERROR names the brand, process and date, and lists every assigned person with their status.
The suggestion engine then ranks resolutions: move an assigned person's weekly off, call in a colleague from a weekly off or closed day
(comp-off owed), or use someone with spare capacity as temporary cover, ranking same-pod and backup staff first.
If there is no candidate, the panel says the gap needs manual action.

**5. How does your system handle conflicting requirements or insufficient staffing?**
It never produces a silently invalid roster. Mandatory rules (coverage, unassigned processes) are errors; preferences, missing weekly rest
and overloaded people are warnings. When requirements conflict, coverage wins over preferences automatically, and the remaining
errors stay visible with an explanation until the manager resolves them.

**6. Which parts did you automate, and which did you leave under human control? Why?**
Automated: base statuses, weekly-off placement, coverage calculation, validation, ranking of fixes, and re-validation after every change.
Human-controlled: approving leaves, choosing and applying a fix, manual overrides, regenerating (which discards manual edits for that month)
and deciding what is published. Staffing trade-offs involve people and client commitments, so the tool advises and the manager decides.

**7. If the company doubled its team and brand count, what would you change?**
Replace the greedy generator with a constraint solver (OR-Tools CP-SAT) for global optimality and fairness across weeks and months;
generate per pod in parallel; store rosters per month per pod instead of one document per month; paginate or virtualise the grid;
add authentication and roles (pod lead versus operations manager); and add background jobs and notifications.
The per-collection MongoDB indexes already support the larger data volume.

**8. If you had one additional week, what would you improve first?**
Regeneration that preserves manual edits and locked cells, so a leave change only re-plans what it affects. After that: configurable fixed
weekly-off days, comp-off accrual and approval, fair weekend rotation across months, an approval workflow for pod leads with notifications on
published changes, shift timings, and automated tests for the engine and validator.

## Known limitations
- The generator is greedy and explainable rather than globally optimal.
- Regenerating a month discards manual edits for that month.
- A leave whose date is changed after creation does not clear its old date in an already generated roster.
- Month-edge weeks are not planned across month boundaries.
- No authentication, since this is a single-manager assessment build.

## Submission checklist
- [ ] Deployed application URL (above)
- [ ] GitHub repository with README, setup instructions and `server/.env.example`
- [ ] Demo video, 3–5 minutes: roster generation, different brand schedules, conflict detection, handling a change
- [ ] Approach note (`docs/APPROACH.md`)
- [ ] LinkedIn profile link (public and working)
- [ ] Email to ozair.shaikh@datastraw.in and aryan.jaiswal@datastraw.in, CC the talent address from the assignment PDF, subject: `Smart Roster Management System Assignment - Suryansh <surname>`