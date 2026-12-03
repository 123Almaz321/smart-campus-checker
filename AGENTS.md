# AGENTS.md

## Scope
Smart Campus Room Availability Checker. One fictional room, fictional bookings, fixed fictional current time 09:00. No login, database, network calls, real personal data or payments.

## Rules for coding agents
- Booking rules live only in `src/rules.js` (pure functions). `src/ui.js` must not contain rules.
- AC1–AC6 and the test set T1–T8 in `docs/CONTRACT.md` are frozen. Do not change them to make a solution pass.
- Fictional data (room, bookings, current time) must not change.
- Write text to the page with `textContent` only. `innerHTML`, `eval` and `document.write` are forbidden (ESLint enforces this).
- No new dependencies, external scripts or CDNs (the CSP allows only `'self'`).
- No secrets, tokens or API keys anywhere, including screenshots and logs.

## Safe commands
`npm test`, `npm run lint`, `npm run e2e`, `node test/dast.mjs` (local server only), `git status`, `git diff`, `git log`.

## Forbidden
Deploying anywhere, pushing or merging to `main`, force-pushing, changing repository settings, scanning third-party services, editing or deleting tests to make them pass, deleting evidence files.

## Review gate
Every change goes through a branch and a pull request linked to an issue. The PR shows the diff and real test output. A human reviewer approves before merge; authors do not approve their own PRs.
