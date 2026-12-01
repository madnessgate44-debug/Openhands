BLOCKER: none
last_seq: 3
ack seq 3

- idle: run 323 2026-12-01 - no new inbox seq (store `seq: 3` = `last_seq: 3`), no `status=ready` item (all 5 backlog items done), no open PR the loop may act on (#42 touches `.github/**` -> HIGH, owner-only). Nothing done this run beyond this line.

**Owner brief**
- BLOCKER: none.
- Changed: this ledger PR (docs/STATUS.md only) - idle line for run 323. No code, no new backlog item.
- Evidence: Verified - inbox `seq: 3` equals `last_seq: 3` (nothing new, no second ack); 0 `status=ready` items in docs/BACKLOG.md; open PRs = 1 (#42, HIGH, `.github/workflows/**` in its file list, head `3717f21f10`, unchanged since 2026-10-31); local main = origin/main = `17c3e3f31a19`.
- Costs / irreversible steps: none.
- Next action for the owner: decide on #42 (merge or close), or give the loop one job - it has now idled 323 runs in a row.

Last 5 actions:
- run 323: no new seq, no ready item; idle ledger line (docs-only).
- run 322: no new seq, no ready item; idle ledger PR #347 merged (LOW, docs-only).
- run 321: no new seq, no ready item; idle ledger PR #346 merged (LOW, docs-only).
- run 320: no new seq, no ready item; idle ledger PR #345 merged (LOW, docs-only).
- run 319: no new seq, no ready item; idle ledger PR #344 merged (LOW, docs-only).

Next: none queued. The loop stays paused until a new `ready` item or a new inbox seq arrives. One HIGH-risk PR awaits the owner: #42 (watchdog).

Details
- Inbox: `curl -fsS --max-time 8 ".../item/inbox"` -> HTTP 200, `seq: 3`, `type: task`, `ts: 2026-10-28`, equal to `last_seq` 3, so already handled (BL-4). No ack written; neither secret variable printed.
- #42 (`feat/watchdog`, draft=false, base `main`, updated 2026-10-31T02:04:06Z, head `3717f21f10`): files are `.github/workflows/validate.yml`, `.github/workflows/watchdog.yml`, `.gitignore`, `README.md`, `docs/WATCHDOG.md`, `scripts/watchdog.py`, `tests/watchdog_test.sh` -> touches protected path `.github/**` -> HIGH risk -> never auto-merged by the loop. Only the owner can decide.
- Idle churn: with an empty queue the protocol yields one docs-only ledger PR per run, so 323 idle runs are 300+ noise merge commits. A cheaper shape (idle line folded into the next real PR, or STATUS.md touched only when something changes) needs the owner's word because it edits `docs/LOOP.md`.
- This PR (`chore/idle-run-323`): docs/STATUS.md only -> LOW risk, no protected path. Merged under the `docs/LOOP.md` grant only if CI `validate` is green.
- Blocked: `scripts/loader_smoke.py` needs openhands-sdk, which does not install in this sandbox (`lxml` has no Python 3.13 wheel); CI runs it. `scripts/validate.py` needs `pip install pyyaml` here.
- Housekeeping (needs the owner's word): stale remote branches (`chore/idle-*`, `status/*`) from earlier idle runs; deleting them is a remote write.
- No schedule claim: a written cron is not a scheduler; sessions cannot self-schedule.
