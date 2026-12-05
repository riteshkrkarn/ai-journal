# Personal assistant improvements

Improve conversation quality using existing personal journals and goals.

- [x] Preserve bounded conversation context per authenticated connection; verify isolation and ordering.
- [x] Retrieve relevant personal context using user-scoped journal and goal services.
- [x] Fix date-filtered summaries; verify topic and date constraints together.
- [x] Use the actual search query and one embedding; filter weak matches.
- [x] Add instructions for evidence-grounded, intent-aware responses (model evaluation pending).
- [x] Prevent false success when a personal goal update matches no goal.
- [x] Use the user's time zone for relative dates and calendar events; test invalid and ambiguous times.
- [x] Add synthetic behavior evaluation scenarios and a scoring tool; review privacy boundaries.
- [x] Run applicable offline checks and commit completed improvements separately.

Live model evaluations require an isolated test account and remain to be run.
