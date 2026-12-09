# Blue Shift

**One analyst. Every side of the breach.**

A browser game that teaches CompTIA Security+ (SY0-701) by doing the job: hunt in a SIEM, fix firewall rules, secure a campus, run incidents, and sometimes sit in the attacker's seat (simulated, conceptual, exam-level).

> Status: Phase 2 (visual direction) is complete and awaiting approval. See `docs/PROGRESS.md`.

## Run it
```bash
npm install
npm run dev        # http://localhost:5173  ·  screens gallery: /screens.html
npm test           # engine unit tests (vitest)
npm run check      # svelte-check + tsc
npm run build      # static build in dist/ (BASE_PATH=/repo-name/ for GitHub Pages)
```
Routes: `#/hub`, `#/siem`, `#/firewall`, `#/campus`, `#/incident`.

## Docs
- `docs/game-design.md`, `docs/coverage.md`, `docs/objectives.md`, `docs/research.md`: what is taught and how.
- `docs/art-direction.md`, `docs/quality-references.md`, `docs/asset-prompts.md`: the look and how the art was made.
- `docs/DECISIONS.md`, `docs/PROGRESS.md`: decisions and status.

All companies, people, IPs (RFC 5737) and domains are fictional. No real exploit code or working attack steps.
