BLOCKER: none
last_seq: 3
ack seq 3

- idle: run three-hundred-and-seventeenth 2026-11-30 - no new inbox seq (store `seq: 3` = `last_seq: 3`), no `status=ready` item, no open PR the loop may act on (#42 touches `.github/**` -> HIGH, owner-only). Nothing done this run beyond this line.

**Owner brief**
- BLOCKER: none.
- Changed: this ledger PR (docs/STATUS.md only) - idle line for run 317. No code, no new backlog item.
- Evidence: Verified - inbox `seq: 3` equals `last_seq: 3` (nothing new, so no second ack); `grep -cE 'status=(ready|in.progress)' docs/BACKLOG.md` -> 0 (BL-1..BL-5 `done`); open PRs = 1: #42 only (HIGH, `.github/workflows/**`, head `3717f21f10`, owner-only, `validate` green on 2026-10-31).
- Costs / irreversible steps: none.
- Next action for the owner: decide on #42 (merge or close) or give the loop one job - it has now idled 317 runs in a row.

- idle: run three-hundred-and-sixteenth 2026-11-30 - no new inbox seq (store `seq: 3` = `last_seq: 3`), no `status=ready` item, no open PR the loop may act on (#42 touches `.github/**` -> HIGH, owner-only). Nothing done this run beyond this line.

Last 5 actions:
- run 317: no new seq, no ready item; idle ledger line (docs-only).
- run 316: no new seq, no ready item; idle ledger PR #341 merged (LOW, docs-only, `validate` green).
- run 315: no new seq, no ready item; idle ledger line (docs-only).
- run 314: no new seq, no ready item; idle ledger PR #339 merged (LOW, docs-only, `validate` green).
- run 313: no new seq, no ready item; idle ledger PR #338 merged (LOW, docs-only, `validate` green).

Next: none queued. The loop stays paused until a new `ready` item or a new inbox seq arrives. One HIGH-risk PR awaits the owner: #42 (watchdog).

Details
- Inbox: `curl -fsS --max-time 8 ".../item/inbox"` -> HTTP 200, `seq: 3`, `type: task`, equal to `last_seq` 3, so already handled (BL-4, verified present on main via `guard.py extract_heredocs`). No ack written; neither secret variable printed.
- #42 (`feat/watchdog`, draft=false, base `main`, updated 2026-10-31T02:04:06Z, head `3717f21f103a`): files include `.github/workflows/validate.yml`, `.github/workflows/watchdog.yml`, `scripts/watchdog.py` -> touches protected path `.github/**` -> HIGH risk -> never auto-merged by the loop. Its only CI check is `validate: completed success` (re-verified this run). Unchanged since 2026-10-31; only the owner can decide on it.
- Idle churn: with an empty queue the protocol yields one docs-only ledger PR per run, so 316 idle runs are 300+ noise merge commits. A cheaper shape (idle line folded into the next real PR, or STATUS.md touched only when something changes) needs the owner's word because it edits `docs/LOOP.md`.
- This PR (`chore/idle-run-317`): docs/STATUS.md only -> LOW risk, no protected path. Merged under the `docs/LOOP.md` grant only if CI `validate` is green.
- Blocked: `scripts/loader_smoke.py` needs openhands-sdk, which does not install in this sandbox (`lxml` has no Python 3.13 wheel); CI runs it. `scripts/validate.py` needed `pip install pyyaml` here; it then exited 0.
- Housekeeping (needs the owner's word): stale remote branches (`chore/idle-*`, `status/*`) from earlier idle runs; deleting them is a remote write.
- No schedule claim: a written cron is not a scheduler; sessions cannot self-schedule.
