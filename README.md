# Smart Campus Room Availability Checker

A small web app that checks whether a fictional campus room is free for a future start time and duration. It answers **Available** or **Unavailable** with a reason. All data is fictional: one room, two fixed bookings, and a fixed current time of 09:00.

The booking rules, acceptance criteria AC1–AC6 and the common test set T1–T8 are defined in [docs/CONTRACT.md](docs/CONTRACT.md).

## Requirements
- Node.js 20 or newer (for the tests)
- Google Chrome and Playwright (only for the UI tests)
- ESLint 9 or newer (only for the lint check)

No build step and no runtime dependencies: the app is plain HTML, CSS and JavaScript.

## Setup and run
```bash
git clone https://github.com/123Almaz321/smart-campus-checker.git
cd smart-campus-checker
python3 -m http.server 8000
```
Then open http://localhost:8000. You can also open `index.html` directly in a browser.

The form can be prefilled from the address bar, for example `?start=15:00&duration=121&check=1`.

## Tests
| Command | What it checks | Needs |
| --- | --- | --- |
| `npm test` | Unit tests for the booking rules (`test/rules.test.js`), including durations 0, 120 and 121, overlap, blocked room, adjacent intervals and unchanged bookings | Node 20+ |
| `npm run e2e` | Runs T1–T8 through the real page in Chrome; writes a log to `evidence/logs/` and screenshots to `evidence/screenshots/` | `npm i -D playwright`, Chrome |
| `npm run lint` | ESLint security rules: no `innerHTML`, `eval` or `document.write` | ESLint 9+ |
| `node test/dast.mjs` | Safe XSS and injection inputs against the local app only | Playwright, Chrome |

Expected result: all unit tests pass, `UI tests passed: 8 / 8`, and lint prints no errors.

## Structure
| Path | Role |
| --- | --- |
| `index.html` | Page and Content-Security-Policy |
| `src/rules.js` | Validation and availability rules (pure functions, no DOM) |
| `src/ui.js` | Reads the form and shows the decision with `textContent` |
| `src/styles.css` | Layout; one column below 480 px |
| `test/` | Unit, UI and security tests |
| `docs/` | Contract, issues, review notes and the background-agent task |
| `AGENTS.md` | Rules for AI coding agents working in this repository |

## Workflow
Changes are made on a branch, linked to an issue and merged into `main` only through a reviewed pull request. Direct pushes to `main` are not used.
