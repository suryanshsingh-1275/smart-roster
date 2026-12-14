# Approach note

**Problem.** A roster is only useful if every brand is covered on the days it operates. I treated the task as a constraint
problem, not a calendar: separate *what a brand needs* (operating calendar + minimum staff per process) from *what an
employee does* (W / WO / H / L / C per day).

**Solution in 3 steps.**
1. Generate: apply leaves and closed days, then place one weekly off per employee per week using a cost function in which
   a coverage gap costs 1000, so mandatory coverage always beats preferences and fairness.
2. Validate: a separate pass recomputes coverage from the grid and reports ERRORs (mandatory) and WARNINGs (soft). Every manual edit
   and every new leave goes through the same validator.
3. Resolve: for any gap, the app ranks fixes (move a weekly off, call in a colleague, temporary cover) and applies one only when
   the manager clicks.

**Key decisions.**
- Deterministic, explainable logic instead of a black box, so a manager can see why a day is flagged.
- Impossible rosters are generated and flagged, never hidden.
- All master data is editable in the UI; calendars and minimums are configuration, not code.
- Bench backups model how single-employee, 365-day brands are covered in practice.

**Trade-offs.** The generator is greedy (fast, explainable, not globally optimal). At larger scale I would move to an
OR-Tools CP-SAT model and Postgres.