# SHINGUN HANDOFF — pivot ratified 2026-11-25

Read top to bottom before touching anything. ARCHITECTURE.md (Part I = build
contract) and QUESTIONS.md (ambiguity log #1–#39) are the canon; this file is
the work order. Local-only, untracked — gitignore it or fold it into the canon
once consumed.

## Owner verdict (LOCKED — do not re-litigate)

> "I don't need a budget line. I need something that can solve."
> "My main workflow is going to be either Vibe/Antigravity/Antigravity CLI/
> Vibe CLI, with shingun as a headless node server."

- Shingun pivots: autonomous swarm platform → **headless CTF server**. A
  local-or-SSH-reachable tool repository + event store + optional headless
  swarm, consumed by the owner's real agent workflow (Vibe desktop/CLI,
  Antigravity desktop/CLI). Reasoning lives THERE; shingun provides CTF-shaped
  doors and fast deterministic I/O.
- **Budget UI: removed.** Strip every budget surface from dashboard/API/status.
  Keep ONE invisible hard preflight cap per run as spend insurance. No ledgers
  in API responses, no budget UI, no lane accounting surfaced anywhere.
- **Web designs: dead.** All dashboard/site investment stops. Owner's
  UNCOMMITTED `web/*.mjs|html|css` WIP is HIS — **ask before touching or
  removing**. `web/mocks/` (untracked, from a parallel session) and
  `workspace-archive-2026-11-25/` — owner adjudicates, do not delete silently.
- Anti-goal: no further personas/master-triage prompt sophistication, no
  orchestration prestige. Maintenance weight is REMOVED, not iterated.
- Deadline pressure is real: smallest correct path, verified by running code.

## Repo state (facts, 2026-11-25)

- `main` = origin/main (`71779c3`) + ONE local unpushed commit: `7b083a4`
  "ingest: tcp:// targets — the nc-class challenge door" (tcp://host:port
  targets; CLI `--target-note` + target-only runs; worker RAW-TCP prompt
  branch). Push needs the owner's word — never push unasked.
- Full suite NOT re-run after the tcp patch; `acceptance-ingest` 8/8 standalone.
  Baseline before patch: 56 tests / 55 pass / 1 skip (Windows symlink,
  Linux-deferred). Do this first.
- Ingest doors: `url / path (folders AND files) / download / upload / none` +
  `target {url: http(s):// or tcp://host:port, note}`; 256MB cap; raw upload =
  non-JSON content-type, filename via `x-shingun-filename` or `?filename=`,
  metadata via query params; zip/tar.gz extract (zero-dep readers).
- Worker tools: `run_shell` (Git Bash on this box, 60s, 10KB output cap),
  `read_file`, `write_file`, `submit_flag`, `finish`. Proper Mistral
  tool-call loop.
- Event store: append-only JSONL under `workspace/challenges/<id>/` — events,
  TARGET.md, transcripts, worktrees, notes. Resume/postmortem built on replay.
- `.env`: live OPENAI_API_KEY (mistral-compat, validated 200) — do not print it.
- Sibling repo `E:\lamesa\2026\ctf-platform` (KURO MART Flask platform,
  local-only, no remote): the benchmark bed. NEVER mixed into shingun.
- Commit style: no trailers/co-author lines. Ladder author/committer dates
  (owner convention); last stamp `2026-11-25T07:25:00+08:00`.

## LIVE RIGHT NOW (check, don't assume)

- Swarm `secure-printer` launched against `tcp://xebec.cylabacademy.net:10071`
  (3 workers, hard cap $0.75; challenge text + recon facts riding in
  `--target-note`). If this handoff is being read in a fresh session, the
  runtime that owned the process is gone: artifacts persist at
  `workspace/challenges/secure-printer/` — inspect with
  `node bin/shingun.mjs status`.
- Recon truth: port OPEN, SILENT until a specific protocol line — no banner in
  6s; `help/menu/1/print/public/test`, bare newline, and worker-tried
  length-prefixed binary lines all drew no reply. The owner's two challenge
  screenshots never transferred. **Ask the owner to paste the menu text.**
  With it, steer the existing swarm (master directive / `steer`); without it,
  a re-run just re-blinds. Also ask the flag format if the platform shows one.

## WORKSTREAMS

### P0 — verify + consolidate (no behavior change)
1. Full suite:
   `"C:/Users/elaij/AppData/Local/Zed/node/node-v24.22.1-win-x64/node.exe" --test --test-concurrency=1 --test-timeout=180000 "test/*.test.mjs"`
   (cwd = repo root; trailing-slash dir form breaks Node ≥24). Kill any
   http-ism regression from the tcp door.
2. Append QUESTIONS.md #40 = the pivot verbatim + workstream map (owner tokens
   above). Keep it an ambiguity-log entry, short.
3. On owner's word: push `7b083a4` (+ any P0 commits). Regular push, main,
   once per session-branch per the standing rule.

### P1 — pivot surgery (the requested cleanups)
4. **Budget UI removal.** API + status + any dashboard surfaces: budget gone.
   Internal: collapse the per-scope/lane ledger machinery to a single
   per-swarm hard cap enforced in preflight (refusal error explains the cap in
   one line). Budget-related tests rewritten to the new contract. If lane
  machinery is load-bearing for the cap only, simplify it out.
5. **Dashboard teardown to a stub.** `serve` keeps: HTTP JSON API (127.0.0.1)
   + ONE minimal status route (JSON, not HTML). Asset-serving for the old
   dashboard goes. The owner's `web/*` uncommitted WIP: ASK — he may want to
   keep the files for parts (n8n canvas etc.) even if the server stops serving
   them.
6. **Codebase cleanup pass.** Remove dead shims/demo residue that belongs to
   this repo (never the sibling ctf-platform, never owner web WIP); candidates
   found by the suite + grep, not zeal. `benchmark/` stays gitignored.
7. **SSH mode documented + verified** (works TODAY, just unsaid):
   `shingun serve` binds 127.0.0.1 on the remote box; owner runs
   `ssh -L 8787:127.0.0.1:8787 user@box` and points agents at
   `http://127.0.0.1:8787`. Add `SHINGUN_BIND` env override ONLY if the owner
   wants it. Put the exact lines in README §usage.

### P2 — agent-workflow integration (the point of the pivot)
8. **MCP server** in one new `src/mcp.mjs`, zero-dep, reusing server internals
   (no duplicated logic). Tools, first cut, exactly these:
   - `ingest_challenge {url|path|bytes?, filename?, title?, hint?, target?}`
   - `tcp_session {action: connect|send|recv|close, sid?, host?, port?, data?, timeoutMs?}` — persistent bidirectional sessions; this is the
     primitive one-shot bash cannot give an agent facing a silent nc service.
   - `read_artifact {challengeId, path}`,
     `search_artifacts {challengeId, pattern}`
   - `submit_flag {challengeId, flag}` — recorded into the event store
   - `swarm_run {challengeId, workers?}` / `swarm_status {swarmId}` — optional
     headless sink, demoted to just-more-tools
   Events for every tool action land in the same event store as everything
   else. MCP transport: stdio for local mount; streamable-HTTP variant for the
   SSH-tunnel case. Keep the HTTP API untouched ON TOP (it is the wire
   contract for anything non-MCP).
9. **Mount + smoke-test in both real workflows:** Vibe (config-mc; consult the
   vibe skill's MCP config docs) and Antigravity. Acceptance: from a Vibe
   session, ingest a real picoCTF zip via the MCP tool and read an artifact
   back — no shingun CLI touched by the human.
10. README rewrite around the pivot: install/run (local + SSH-tunnel), MCP
    mounting lines, tool list, ingest contract. Cut swarm-marketing prose.

### P3 — evidence runs (prove the pivot, don't demo it)
11. Secure Printer: get the menu text from the owner → steer or re-run → flag
    or postmortem from the event store (persist cost + transcript count).
12. The honest bench: 3–5 real picoCTF challenges, solved by the OWNER working
    in Vibe with shingun mounted as tools, vs his previous workflow. That is
    the product test the pivot predicts winning.

## Hard constraints

- NEVER touch or commit `web/*` (owner's uncommitted WIP). Ask about
  `web/mocks/`, `workspace-archive-2026-11-25/` before any rm.
- Never push without the owner's word. Never force-push. No trailers in
  commits.
- Zero-dependency repo stays: no package.json, no node_modules, no registry
  fetches — the MCP shim incl. protocol framing is hand-rolled.
- Node ≥20 ESM; on this box use the Zed node binary above (Laragon's Node is
  too old).
- Tests hermetic; the live-CTF egress only happens in explicit run modes.
- User reads blunt evidence: paths, tests, diffs, dollars. No cheerleading.
