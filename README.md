
# Smart Roster Management System

A browser-based tool that lets an operations manager **plan, generate, validate and manage monthly rosters** across multiple brands, processes and pods. It solves the scheduling problem rather than digitising a spreadsheet: every brand's required coverage is checked on every required day, and anything that cannot be satisfied is **flagged and explained**, never silently hidden.

| | |
|---|---|
| **Live app** | https://smart-roster-3vo3.onrender.com |
| **Demo video (3–5 min)** | https://drive.google.com/file/d/1KNTruKTDyjBJLQxppwGwCE3xCTAUj_6N/view?usp=sharing |
| **GitHub** | https://github.com/suryanshsingh-1275/smart-roster |
| **Author** | Suryansh · [LinkedIn](https://www.linkedin.com/in/suryansh-singh-7454a036a) |

## Approach in brief

Each brand/process has an operating calendar and a minimum staffing level, and each employee has a daily status (working, weekly off, closed day, leave, comp-off). A deterministic generator places weekly offs using a cost function in which breaking mandatory client coverage always outweighs any preference. A separate validator recomputes coverage from the stored roster, so generated rosters and manual edits are checked by the same rules, and every gap comes with ranked, explainable fixes that the manager chooses to apply.

## Features

- Central database of employees, brands, processes, pods, pod leads and assignments, all editable in the UI with no code changes.
- Per-process operating calendars: **365 days**, **daily except public holidays**, **Sundays + holidays off**.
- Minimum staffing per process, with per-weekday overrides.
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
npm run install:all

# Create server environment file
cp server/.env.example server/.env

# Edit server/.env and set MONGODB_URI

# Start API (terminal 1)
npm run dev:server

# Start UI (terminal 2)
npm run dev:client
```

- API: http://localhost:4000
- UI: http://localhost:5173

The sample dataset is seeded automatically on first start. The **Reset sample data** button in the header restores it at any time.

### Environment variables

| Variable | Purpose | Example |
|---|---|---|
| `PORT` | API port | `4000` |
| `MONGODB_URI` | MongoDB connection string | `mongodb://127.0.0.1:27017` |
| `MONGODB_DB` | Database name | `roster` |

## Deployment (Render, single service)

Express serves the built React app, so one web service is enough.

1. Create a MongoDB Atlas cluster.
2. Configure the MongoDB connection string.
3. On Render, create a Web Service from the GitHub repository.
4. Configure:
   - **Build command:** `npm run build`
   - **Start command:** `npm start`
   - **Environment:** `MONGODB_URI`, `MONGODB_DB=roster`
5. Open the deployed URL. Sample data is seeded on the first start.

## Project structure

```text
smart-roster/
├── package.json
├── docs/
│   └── APPROACH.md
├── server/
│   ├── .env.example
│   └── src/
│       ├── index.ts
│       ├── app.ts
│       ├── config/
│       ├── models/
│       ├── routes/
│       ├── controllers/
│       ├── services/
│       ├── middleware/
│       ├── utils/
│       ├── engine.ts
│       ├── validate.ts
│       ├── suggest.ts
│       ├── rules.ts
│       ├── seed.ts
│       ├── types.ts
│       └── dates.ts
└── client/
    └── src/
        ├── App.tsx
        ├── api.ts
        ├── types.ts
        ├── styles.css
        ├── main.tsx
        ├── lib/
        └── components/
```

## Data model

- Pods contain employees and pod leads.
- Brands contain processes.
- Assignments connect employees to processes with PRIMARY or BACKUP roles.
- Leaves and comp-offs are stored separately.
- Holidays are company-wide.
- Rosters store monthly employee schedules.

Roster statuses:

- **W** — Working
- **WO** — Weekly Off
- **H** — Closed Day or Holiday
- **L** — Leave
- **C** — Comp-off

The brand/process operating calendar is deliberately separate from an employee's schedule: a process can be open on a Sunday while a given employee is off.

## API

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/data` | All master data |
| POST / PUT / DELETE | `/api/:collection[/:id]` | CRUD operations |
| POST | `/api/roster/generate` | Generate monthly roster |
| GET | `/api/roster/:month` | Roster, issues and coverage |
| PUT | `/api/roster/:month/cell` | Manual edit and re-validation |
| GET | `/api/roster/:month/suggestions` | Ranked fixes for coverage gaps |
| POST | `/api/roster/:month/apply` | Apply a suggestion |
| POST | `/api/reset` | Reset sample data |

## How the scheduling works

1. **Base status:** Every employee gets a status based on leave, comp-off and operating calendars.
2. **Weekly offs:** The generator places weekly offs while considering mandatory coverage.
3. **Cost function:**
   - +1000 per missing person on any required process.
   - +3 per colleague on the same process already off.
   - +2 per employee already off that day.
   - −5 if it matches the employee's preferred day.
4. **Employee ordering:** Primary owners first, unassigned staff next, bench backups last.
5. **Validation:** The stored roster is independently checked for coverage gaps and scheduling conflicts.

## Issues reported

| Severity | Type | Meaning |
|---|---|---|
| ERROR | `COVERAGE_GAP` | Fewer people working than required |
| ERROR | `UNASSIGNED_PROCESS` | A process has nobody assigned |
| WARNING | `MISSING_OFF` | An employee has no rest day in a week |
| WARNING | `PREFERENCE` | Weekly off is not on a preferred day |
| WARNING | `OVERLOAD` | One person is the only cover for 3+ processes |

## Fix suggestions

| Type | Meaning |
|---|---|
| `MOVE_OFF` | Move an assigned employee's weekly off |
| `CALL_IN` | Call someone in from a weekly off or closed day |
| `REASSIGN` | Temporarily reassign someone with spare capacity |

Same-pod and BACKUP employees rank first. Nothing is applied until the manager clicks **Apply**.

## Sample dataset

- **32 employees** in 4 pods.
- **20 brands:** 16 single-resource brands (80%) and 4 multi-employee brands.
- Multiple processes including CS, ACC, NDR and Retention.
- Backup employees for coverage.
- Mixed operating calendars, public holidays and sample leaves.

## Demo walkthrough

1. Open the Setup tab and browse employees, processes and assignments.
2. Open the Roster tab and generate the December 2026 roster.
3. Explore Company, Pod, Brand, Process and Employee views.
4. Add a leave for Diya Shah on December 8, 2026, and observe the resulting coverage gaps.
5. Review ranked suggestions and apply a resolution.
6. Add a leave for Kabir Singh and observe how backup coverage prevents a gap.
7. Manually edit a roster cell and observe validation.
8. Export the roster as CSV.

## Assumptions

- One rest day per Monday–Sunday week.
- A closed day, holiday, leave or comp-off counts as that week's rest day.
- Sole employees of brands open seven days are paired with bench BACKUP employees.
- Mandatory coverage constraints take priority over employee preferences.
- No shift timings: a day is either worked or not.
- Public holidays apply company-wide.

## Requirements coverage

| Assignment requirement | Status |
|---|---|
| 30+ employees, brands, pods and processes | Done |
| Single-resource and multi-resource brands | Done |
| Dynamic assignments | Done |
| Different operating calendars | Done |
| Monthly roster generation | Done |
| Conflict detection and validation | Done |
| Company, pod, brand, process and employee views | Done |
| Manual editing with validation | Done |
| Handling changes after generation | Done |
| Backup recommendations | Done |
| CSV export | Done |

## Tell us how you think

**1. How did you model employees, brands, processes, pods and their relationships?**

A pod groups employees and has a lead. A brand owns processes, and each process carries its own operating calendar and minimum staffing. An assignment links an employee to a process with a role (PRIMARY or BACKUP), supporting many-to-many relationships.

**2. How does the system generate a roster and determine whether it satisfies the required constraints?**

It starts from leave and closed-day statuses, then places weekly offs using a cost function. Mandatory coverage shortfalls have a much higher cost than preferences. A separate validator recomputes coverage for every process and day.

**3. How did you handle single-resource brands versus brands with multiple employees?**

Single-resource brands have one employee handling all their processes, so their weekly offs are scheduled around operating requirements where possible. Brands operating seven days use backup employees. Multi-employee brands distribute coverage across their assigned employees.

**4. What happens when an employee who manages all processes for a brand is unavailable?**

Coverage drops below the minimum, triggering a visible error. The suggestion engine ranks possible resolutions, including moving weekly offs, calling in colleagues or temporary reassignment.

**5. How does the system handle conflicting requirements or insufficient staffing?**

Mandatory rules are reported as errors, while preferences and other softer constraints are warnings. The system does not silently hide coverage gaps.

**6. Which parts did you automate, and which did you leave under human control?**

Automated: weekly-off placement, coverage calculation, validation and ranked suggestions.

Human-controlled: approving leaves, selecting fixes, manual overrides and deciding what gets published.

**7. If the company doubled its team and brand count, what would you change?**

I would consider a constraint solver such as OR-Tools CP-SAT for global optimisation, parallel generation, background jobs, authentication and role-based access.

**8. If you had one additional week, what would you improve first?**

I would improve roster regeneration to preserve manual edits and locked cells, followed by fixed weekly-off configuration, comp-off approval, fairness across months and automated testing.

## Known limitations

- The generator is greedy and explainable rather than globally optimal.
- Regenerating a month discards manual edits for that month.
- Month-edge weeks are not planned across month boundaries.
- No authentication, since this is a single-manager assessment build.
