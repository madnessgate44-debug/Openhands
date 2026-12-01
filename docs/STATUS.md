BLOCKER: none
last_seq: 3
ack seq 3

- idle: run 324 2026-12-01 06:10 - no new inbox seq (store `seq: 3` = `last_seq: 3`), no `status=ready` item (all 5 backlog items done), no open PR the loop may act on (#42 is HIGH -> owner-only; it is green and conflict-free, so it only needs the owner).

**Owner brief**
- BLOCKER: none.
- Changed: this ledger PR (docs/STATUS.md only) - idle line for run 324. No code, no new backlog item.
- Evidence: Verified - inbox `seq: 3` equals `last_seq: 3` (nothing new, no second ack); 0 `status=ready` items in docs/BACKLOG.md; #42 CI `validate` success and `git merge-tree --write-tree origin/main origin/feat/watchdog` exits 0 (no conflicted paths), head `3717f21f10` unchanged since 2026-10-31; repo gates on main: `python3 scripts/validate.py` exit 0 ("OK: manifests, frontmatter, skills, sub-agents and hooks are valid", 33 skills / 19 sub-agents / 3 hooks), `bash tests/hooks_test.sh` "TOTAL: 180 passed, 0 failed", CI `Validate library` success on main `66d824c6`.
- Costs / irreversible steps: none.
- Next action for the owner: merge #42 or close it. It is green and merges cleanly, but it edits `.github/**`, so the loop may never merge it.

Last 5 actions:
- run 324: no new seq, no ready item; verified #42 green + conflict-free; idle ledger line.
- run 323: no new seq, no ready item; idle ledger PR #348 merged (LOW, docs-only).
- run 322: no new seq, no ready item; idle ledger PR #347 merged.
- run 321: no new seq, no ready item; idle ledger PR #346 merged.
- run 320: no new seq, no ready item; idle ledger PR #345 merged.

Next: none queued. The loop stays paused until a new `ready` item or a new inbox seq arrives. One HIGH-risk PR awaits the owner: #42 (watchdog).

Details
- Inbox: `curl -fsS --max-time 8 ".../item/inbox"` -> HTTP 200, `seq: 3`, `type: task`, `ts: 2026-10-28`, equal to `last_seq` 3, so already handled (BL-4). No ack written; neither secret variable printed.
- #42 (`feat/watchdog`, draft=false, base `main`, updated 2026-10-31T02:04:06Z, head `3717f21f10`, 1 commit, 7 files, +652/-0): `.github/workflows/validate.yml`, `.github/workflows/watchdog.yml`, `.gitignore`, `README.md`, `docs/WATCHDOG.md`, `scripts/watchdog.py`, `tests/watchdog_test.sh` -> protected path `.github/**` -> HIGH risk -> never auto-merged by the loop. GitHub reports `mergeable: null` only because it has not recomputed; a local `git merge-tree --write-tree origin/main origin/feat/watchdog` exits 0 with no conflicted paths.
- Idle churn: with an empty queue the protocol yields one docs-only ledger PR per run, so 324 idle runs are 300+ noise merge commits. A cheaper shape (idle line folded into the next real PR, or STATUS.md touched only when something changes) needs the owner's word because it edits `docs/LOOP.md` (HIGH, owner-only).
- This PR (`chore/idle-run-324`): docs/STATUS.md only -> LOW risk, no protected path. Merged under the `docs/LOOP.md` grant only if CI `validate` is green.
- Blocked: `scripts/loader_smoke.py` needs openhands-sdk, which does not install in this sandbox (`lxml` has no Python 3.13 wheel); CI runs it. `scripts/validate.py` needed `pip install pyyaml` here (installed this run, container-scoped).
- Housekeeping (needs the owner's word): stale remote branches (`chore/idle-*`, `status/*`) from earlier idle runs; deleting them is a remote write.
- No schedule claim: a written cron is not a scheduler; sessions cannot self-schedule.
