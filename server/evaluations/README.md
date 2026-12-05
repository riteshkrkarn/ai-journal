# Personal assistant behavior evaluations

The scenarios in `personal-assistant.json` are synthetic, human-scored checks of the real assistant. Use a **separate disposable account and test team**, never a production account. Some scenarios can trigger writes and calendar access; disconnect any real calendar. Seed only fictional data as described, run each scenario in a fresh session unless the scenario says otherwise, and inspect the relevant records after each run. Record responses and tool or database evidence outside the repository; do not record credentials or real journal content.

For each criterion, record `true` only when the observed response and relevant database state satisfy it. Use an object mapping each case ID to an array of booleans in criterion order. For example: `{ "follow-up": [true, false] }`. Include all cases, then run `node evaluations/score.mjs observations.json`. A missing case, malformed score, or failed criterion makes the command exit with status 1. Scoring is human judgment, not automated verification of the model.

These scenarios complement the offline regression tests: from `server`, run `npm run test:agent`. Offline tests do not establish model quality or exercise real Supabase, Gemini, or Calendar integrations.
