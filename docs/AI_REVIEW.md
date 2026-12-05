# AI-agent review of the pull request (read-only)

| Item | Value |
| --- | --- |
| Reviewer | Claude (Anthropic), model Claude Opus 5.5, read-only mode: it read the diff and ran checks but did not edit files during the review |
| Diff reviewed | `main` (31a22cc) → `fix/duration-feedback` at 10fc9d4: `src/rules.js`, `test/rules.test.js`, evidence files |
| Perspectives | security, performance, tests |
| Rule | No finding is accepted until it is checked independently (command, test or browser run). Every finding is classified as **confirmed**, **unverified** or **unsupported** |

## Findings
| ID | Perspective | File / line | Finding | Severity | Independent check | Classification | Action |
| --- | --- | --- | --- | --- | --- | --- | --- |
| AI-01 | Security / robustness | `src/rules.js:78–81`, `src/ui.js:54` | The new message prints the parsed number. A value prefilled from the URL bypasses `maxlength="4"`, so `?duration=` + 400 nines shows "Duration **Infinity** minutes is too long" | Low | Playwright: `?start=15:00&duration=9…9&check=1` → field length 400, message contained "Infinity"; baseline message did not | **Confirmed** | Fixed in 6529e17: unsafe integers get "This duration is too long…"; regression test added (`test/rules.test.js:100`) |
| AI-02 | Security | `src/rules.js:80` | User input is echoed into the message, a possible XSS vector | — | `parseDuration` (line 50) accepts only `^-?\d+$`, so `121<script>` → INVALID_INPUT; `ui.js` writes with `textContent`; `node test/dast.mjs`: 8/8 payloads, 0 injected elements | **Unsupported** | None |
| AI-03 | Performance | `src/rules.js:74–83` | One extra comparison and string building could slow checks | — | 1,000,000 checks: baseline 223–228 ms, branch 236–272 ms (`evidence/after/05-performance-bench.txt`), about 0.25 µs per check; the app runs one check per click | **Confirmed, negligible** | None |
| AI-04 | Tests | `test/e2e.mjs:26` | The UI test T5 checks only `reasonCode`, not the new message text, so a UI regression in the text would not be caught by e2e | Low | Read `e2e.mjs`: cases compare `data-reason` only | **Confirmed** | Not in this PR (scope). The unit test `test/rules.test.js:89` covers the text; message checks in e2e proposed as a follow-up |
| AI-05 | Tests | `test/e2e.mjs:84` | `npm run e2e` fails on a fresh clone: it writes to `evidence/logs/` without creating the folder | Medium (setup) | Fresh clone of 31a22cc: `ENOENT … evidence/logs/03-e2e-ui-tests.txt` (`evidence/before/02-e2e-first-attempt.txt`) | **Confirmed, pre-existing** | Not in this PR (scope). Proposed as a new issue; workaround `mkdir -p evidence/logs` |
| AI-06 | Tests | `test/rules.test.js:28` | Duration 0 keeps the old message, but no test fixes that text, so it could change unnoticed | Low | T4 asserts only `reasonCode` | **Unverified** — whether the 0-message must stay exactly as it is is a product decision, not a defect | Question for the human reviewer |

## Summary
6 findings: 3 confirmed (AI-01 fixed, AI-03 negligible, AI-04 follow-up), 1 confirmed pre-existing (AI-05 follow-up), 1 unverified (AI-06, question for the reviewer), 1 unsupported (AI-02). The AI review does not replace the human review: approval and merge stay with a person.
