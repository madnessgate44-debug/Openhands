BLOCKER: none
last_seq: 3
ack seq 3

**Owner brief**
- BLOCKER: none.
- Changed: this ledger PR (#333, docs/STATUS.md only) - idle line for run 308 added on top of run 307's draft, then merged. No code, no new backlog item.
- Evidence: Verified - inbox `seq: 3` equals `last_seq: 3` (nothing new); `grep -cE 'status=(ready|in.progress)' docs/BACKLOG.md` -> 0 (BL-1..BL-5 `done`); open PRs = 2: this ledger (#333, LOW, docs-only) and #42 (HIGH, `.github/workflows/**`, head `3717f21f10` unchanged since 2026-10-31, left for the owner); `python3 scripts/validate.py` -> exit 0 (33 skills, 19 sub-agents, 3 hooks).
- Costs / irreversible steps: none.
- Next action for the owner: give the loop one job (a `ready` backlog item or an inbox `task`) or turn it off - it has now idled 308 runs in a row.

- idle: run three-hundred-and-eighth 2026-11-29 - no new inbox seq (store `seq: 3` = `last_seq: 3`), no `status=ready` item. The one open PR needing action was the run-307 ledger draft (#333): extended it with this line and merged it (LOW, docs-only, `validate` green). #42 (HIGH) still waits for the owner.

Last 5 actions:
- run 308: no new seq, no ready item; extended ledger PR #333 with this line and merged it (LOW, docs-only, `validate` green).
- run 307: no new seq, no ready item; idle ledger PR #333 opened (draft).
- run 306: no new seq, no ready item; merged ledger PR #332 (LOW, docs-only, `validate` green).
- run 305: no new seq, no ready item; merged ledger PR #331 (LOW, docs-only, `validate` green).
- run 304: no new seq, no ready item; extended and merged ledger PR #330 (LOW, docs-only, `validate` green).

Next: none queued. The loop stays paused until a new `ready` item or a new inbox seq arrives. One HIGH-risk PR awaits the owner: #42 (watchdog).

Details
- Inbox: `curl -fsS --max-time 8 ".../item/inbox"` -> HTTP 200, `seq: 3`, `type: task`, equal to `last_seq` 3, so already handled (BL-4, verified present on main via `guard.py extract_heredocs`). No ack written; neither secret variable printed.
- #42 (`feat/watchdog`, draft=false, base `main`, updated 2026-10-31T02:04:06Z): files include `.github/workflows/validate.yml`, `.github/workflows/watchdog.yml`, `scripts/watchdog.py` -> touches protected path `.github/**` -> HIGH risk -> never auto-merged by the loop. Unchanged for 29 days; only the owner can decide on it.
- Blocked: `scripts/loader_smoke.py` needs openhands-sdk, which does not install in this sandbox (`lxml` has no Python 3.13 wheel); CI runs it.
- Housekeeping (needs the owner's word): stale remote branches (`chore/idle-*`, `status/*`) from earlier idle runs; deleting them is a remote write.
- No schedule claim: a written cron is not a scheduler; sessions cannot self-schedule.
