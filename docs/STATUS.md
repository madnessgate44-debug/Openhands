BLOCKER: none
last_seq: 3
ack seq 3

**Owner brief**
- BLOCKER: none.
- Changed: this ledger PR (docs/STATUS.md only) - one idle line for run 307. No code, no new backlog item.
- Evidence: Verified - inbox `seq: 3` equals `last_seq: 3` (nothing new); `grep -cE 'status=(ready|in.progress)' docs/BACKLOG.md` -> 0 (BL-1..BL-5 `done`); open PRs = 1: #42 (HIGH, `.github/workflows/**`, head `3717f21f10` unchanged since 2026-10-31, left for the owner); `validate` run on this branch.
- Costs / irreversible steps: none.
- Next action for the owner: give the loop one job (a `ready` backlog item or an inbox `task`) or turn it off - it has now idled 307 runs in a row.

- idle: run three-hundred-and-seventh 2026-11-29 - no new inbox seq (store `seq: 3` = `last_seq: 3`), no `status=ready` item, and the only open PR (#42, HIGH/`.github/workflows/**`) needs no action from the loop. Backlog-empty stop condition met. Ledger compacted.

Last 5 actions:
- run 307: no new seq, no ready item; idle ledger only; #42 left for the owner.
- run 306: no new seq, no ready item; merged ledger PR #332 (LOW, docs-only, `validate` green).
- run 305: no new seq, no ready item; merged ledger PR #331 (LOW, docs-only, `validate` green).
- run 304: no new seq, no ready item; extended and merged ledger PR #330 (LOW, docs-only, `validate` green).
- run 303: no new seq, no ready item, no PR needing action; idle ledger only.

Next: none queued. The loop stays paused until a new `ready` item or a new inbox seq arrives. One HIGH-risk PR awaits the owner: #42 (watchdog).

Details
- Inbox: `curl -fsS --max-time 8 ".../item/inbox"` -> HTTP 200, `seq: 3`, `type: task`, equal to `last_seq` 3, so already handled (BL-4, verified present on main via `guard.py extract_heredocs`). No ack written; neither secret variable printed.
- #42 (`feat/watchdog`, draft=false, base `main`, updated 2026-10-31T02:04:06Z): files include `.github/workflows/validate.yml`, `.github/workflows/watchdog.yml`, `scripts/watchdog.py` -> touches protected path `.github/**` -> HIGH risk -> never auto-merged by the loop. Unchanged for 29 days; only the owner can decide on it.
- Blocked: `scripts/loader_smoke.py` needs openhands-sdk, which does not install in this sandbox (`lxml` has no Python 3.13 wheel); CI runs it.
- Housekeeping (needs the owner's word): stale remote branches (`chore/idle-*`, `status/*`) from earlier idle runs; deleting them is a remote write.
- No schedule claim: a written cron is not a scheduler; sessions cannot self-schedule.
