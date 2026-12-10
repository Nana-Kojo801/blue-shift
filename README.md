# Blue Shift

**One analyst. Every side of the breach.**

A browser game that teaches CompTIA Security+ (SY0-701) by doing the job. You start as a new analyst at SikaRail, a payments company in Accra. Over 9 shifts and 68 missions you hunt in a SIEM, fix firewall rules, secure a campus at night, build DNS mail records, run incidents, brief the board, and sometimes sit in the attacker's seat (simulated and conceptual, at exam level).

All 28 SY0-701 objectives are scored in play. `docs/coverage.md` is generated from the mission data, and a test fails if any objective loses coverage.

## Play
```bash
npm install
npm run dev          # http://localhost:5173
```
Or build once and open the static site:
```bash
npm run build && npm run preview   # http://localhost:4173
```
Desktop browser, 1280×720 or larger. No server or account: progress saves in the browser (Profile → export/import a save file).

**Controls:** mouse for everything. In dialogue, Space advances and 1–4 picks a reply. In sorting stages, click a card then press 1–4. Enter checks or continues a stage. Settings (gear, top right) has visual quality, calm motion, relaxed timers (+50% time), and music and effects volume.

## What is in it
- **9 shifts, 68 missions, 14 stage kinds:** sorting belts, painted scenes to inspect, SIEM hunts in a small query language (BQL), a firewall rule editor with live packets, a campus security planner, attack graphs, phishing inboxes, risk calculators and more. Each shift ends with a boss incident.
- **Learning layer:** every scored action feeds a 506-concept mastery model with spaced review (Leitner ladder). **Clearance** shows mastery by objective; **Quick Calls** are short rounds of up to 8 questions on what is due or weakest; the **Codex** explains every concept you have met.
- **Cert Check:** a mini exam (15 questions + 1 PBQ, after Shift 4) and a full exam (90 questions + 2 PBQs, 90 minutes, after Shift 9). Scored on the 100–900 scale with a 750 pass mark.
- **Art and sound:** painted environments and portraits (Higgsfield), an original soundtrack (ElevenLabs Music) and Epidemic Sound effects. The audio is licensed for personal use only (see "Sharing" below).

## Development
```bash
npm test           # vitest: engines, grading, saves, unlocks, content and coverage checks
npm run check      # svelte-check + tsc
GEN_COVERAGE=1 npx vitest run coverage   # regenerate docs/coverage.md after changing missions
```
Stack: Svelte 5 (runes) + Vite, Tailwind 3.4, bits-ui, GSAP, Howler, Canvas 2D. Hash routing; static output in `dist/`.

```
src/lib/
  data/missions/shiftN.ts   mission content (data only)
  data/concepts.ts          concept registry → objectives
  data/bank.ts              exam-style question bank
  mission/stages/*.svelte   one component per stage kind
  engines/                  firewall, SIEM (BQL), campus simulation, with tests
  state/                    save file, progress/unlocks, router, settings
  screens/                  title, hub, mission runner, codex, clearance, cert check, profile
```
To add a mission, add an entry to a `shiftN.ts` file and its id to `data/shifts.ts`, then run `npm test`. The content tests check that every concept, answer and objective is valid.

## Sharing
The repository is private, and the game is for personal study. `.github/workflows/pages.yml` can deploy to GitHub Pages, but it only runs when started by hand, because **a Pages site is public** and the build includes the licensed music and sound effects. To publish, remove `src/lib/assets/audio/` first (the game falls back to synthesised UI sounds and plays without music), then enable Pages (Settings → Pages → GitHub Actions) and run the workflow.

## Docs
- `docs/game-design.md`, `docs/coverage.md`, `docs/objectives.md`, `docs/research.md`: what is taught and how.
- `docs/art-direction.md`, `docs/quality-references.md`, `docs/asset-prompts.md`: the look, and how the art was made.
- `docs/DECISIONS.md`, `docs/PROGRESS.md`: decisions and status.

All companies, people, IPs (RFC 5737 documentation ranges) and domains are fictional. The attacker missions teach recognition and defence; there is no real exploit code and nothing usable against a real system.
