# Background-agent task for Issue #2 (hypothetical)

This is a written specification only. No background agent was run.

## Task
Add a regression test for a 121-minute duration (Issue #2). The test must show that 121 minutes is rejected with `reasonCode` `INVALID_DURATION`, that the message names the entered value and the 120-minute limit, that 120 minutes is still allowed and that the fictional bookings stay unchanged.

## Boundaries
| Item | Allowed | Forbidden |
| --- | --- | --- |
| Files | Edit `test/rules.test.js`; read everything else | Editing `src/`, `docs/CONTRACT.md`, `index.html`, `AGENTS.md`, existing tests T1–T8 or evidence files |
| Commands | `npm test`, `npm run lint`, `git status`, `git diff`, `git log`, `git switch -c`, `git add`, `git commit`, `git push origin <agent branch>` | `git push` to `main`, `git push --force`, `git merge`, `npm install`, deploy commands, any command that calls external services |
| Runtime | Node 20+, at most 15 minutes in total, at most 3 test runs | Long-running servers, background processes left running |
| Sandbox | Isolated container with a fresh clone; network only to the Git remote | Access to the internet, other repositories or production systems |
| Secrets | None needed; no tokens in code, logs or the PR | Reading or printing any environment secret, `.env` files, SSH keys |
| GitHub | Open a pull request from the agent branch | Merging, approving its own PR, changing labels on other issues, repository settings |

## Required output
1. Branch `test/regression-121-agent` created from the latest `main`.
2. One commit `Add regression test for 121-minute duration` with `Closes #2`.
3. Diff touching only `test/rules.test.js`.
4. Test logs: full `npm test` output before the change and after it, attached to the PR.
5. Pull request into `main`, linked to Issue #2, describing the test and its result. The PR is marked "needs human review".

## Human approval
A person (not the agent) reads the diff and the logs, checks that only the test file changed, runs `npm test` locally and approves or requests changes. The agent cannot merge. Merge happens only after the human approval and green tests.

## Rollback
- Before merge: close the PR and delete the agent branch; `main` is untouched.
- After merge: `git revert <merge commit>` in a new branch, open a PR, run `npm test`, merge after review. History is never rewritten on `main`.
