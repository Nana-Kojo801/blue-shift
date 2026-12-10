# Progress

## Phase 1: Research and design ✅
- `docs/objectives.md`: all 28 SY0-701 objectives with sub-bullets and domain weights.
- `docs/research.md`: exam format, PBQ types, learning science, real tools, the offensive side, engagement, browser constraints.
- `docs/game-design.md`: SikaRail world, cast, loop, 11 in-game tools, 9 Shifts and 68 missions.
- `docs/coverage.md`: objective × mission matrix. 0 gaps. (Design: attacker seat in 17 of 68 missions; the built game has it in 16, see the generated section.)

## Phase 2: Visual direction ✅ (approved 2026-12-10)
- `docs/art-direction.md` ("Harmattan Dusk") and `docs/quality-references.md` (references plus a self-review checklist).
- Art: 5 painted environments, 8 character portraits plus 5 expressions, 2 walking sprites, a desk foreground. All prompts and job IDs are in `docs/asset-prompts.md`. All generated on the free unlimited allowance, so 0 credits spent; the 160 credits are reserved for music.
- Stack running: Svelte 5, Vite 8, Tailwind 3.4, bits-ui, GSAP, Howler, Canvas 2D. Hash router, kente-weave screen wipe, quality tiers, calm mode.
- Engines with tests (25 passing):
  - firewall: first match, implicit deny, shadowed, conflicts, iptables
  - SIEM: the BQL query language plus a spray-scenario log generator
  - campus: lighting-aware cameras, sensors, routes, outcomes
- **Five screens:**
  1. **Office hub:** live office, hotspots, dock, shift card, Kasa pings.
  2. **Lantern SIEM:** live password spray, real queries, notables, entity pivot, block and disable actions.
  3. **Gatekeeper firewall:** packet flow decided by the engine, drag-to-reorder rules, hit counters, decision log, iptables preview.
  4. **Sentry campus:** place controls on a budget, then run a night-test intruder.
  5. **Incident scene:** ransomware decision with 3 branches, a live encryption counter and an IR lifecycle tracker.
- Captures: `docs/screens/` holds 9 stills at 2× (5 before, 4 after acting) and 5 WebM clips. Gallery: `/screens.html` on the dev server.
- Checks: `npm run check` gives 0 errors and 0 warnings; `npm run build` is clean. Profiled at 1440×900 with software rendering: Low holds 60 fps on all screens.

### Self-review against `quality-references.md`
| Check | Result |
|---|---|
| Readable in 3 s, sound off | ✅ Each screen has one dominant red signal: the spray row, the RDP-exposed node, the intruder path, the encryption counter. |
| Dialogue ≤ 2 lines | ✅ Every line is 1–2 short sentences. Kasa pings are a single sentence. |
| Ambient motion and cursor response | ✅ Parallax, lamp flicker, LEDs, walkers, dust, packets, live logs, cursor lamp, hover states. |
| No flat panels, default shadcn or emoji | ✅ Smoked glass, brushed-metal title bars, chamfers, kente bands, 70 custom icons. |
| Painted, consistently lit | ✅ Every image is style-locked to the hub painting (amber left, cyan right). |
| Rich, not sparse | ✅ Fixed during review: firewall gained a decision log and trust-zone plates; Sentry gained a placed-controls list and a control-types card. |
| Transform/opacity animation, 60 fps | ✅ Walker moved from `left` to transform; portrait filters moved off animated parents; idle parallax does no work. |
| Calm mode communicates everything | ✅ Verified; fixed a calm-only bug where dialogue never completed. |

Known gaps for Phase 3: JPEG fallbacks for pre-Big-Sur Safari (WebP); settings panel UI (the gear is a stub); music (ElevenLabs Music via Higgsfield credits, cost to be checked first); save system.

## Phase 3: Build ✅
- **Engine:** one mission runner with 14 data-driven stage kinds; fail-forward retries; boss pressure meters; S/A/B/C/F grading and XP (DECISIONS 28–30). The Phase 2 demo screens became stage kinds (siem, firewall, campus, custom ransomware).
- **Content:** 68 missions in 9 shifts (`src/lib/data/missions/shift1.ts` … `shift9.ts`), 506 concepts, 167 bank questions. Every shift ends with a boss.
- **Learning layer:** Leitner mastery per concept; Clearance (mastery by objective, Quick Calls); Codex; Cert Check mini (15 + 1 PBQ, unlocks after 4.8) and full (90 + 2 PBQs, 90 minutes, unlocks after 9.5) on the 100–900 scale; Profile with export, import and reset.
- **Art:** 14 painted environments, 24 portraits and expressions (including the courier and the faceless Harmattan avatar), 2 walker sprites, title key art. Free unlimited allowance only. Logged in `docs/asset-prompts.md`.
- **Accuracy:** content tests check every concept id, answer index, bin, slot and graph edge; dialogue length; and that all IPs are documentation or private ranges. A misleading 7.1 malware item was replaced, and the SQL injection stage was kept conceptual (no payload strings).
- **Coverage:** `docs/coverage.md` now has a section generated from the missions. 28 / 28 objectives are scored in play, 0 gaps. The test fails if it drifts.

## Phase 4: Audio ✅
- 8 music tracks (ElevenLabs Music v2.5): theme, hub, investigate, incident, map, boss, victory, failure. Loops crossfaded end-to-start. Cost about 97 of the 160 credits; 63 left.
- 12 Epidemic Sound effects for diegetic and feedback sounds; small UI blips stay on WebAudio. Effects preload on the first click.
- Licensed for personal use (the user confirmed the game is private and non-commercial). This is why Pages is not enabled (DECISIONS 35, 39).

## Phase 5: Testing, performance, polish ✅
- `npm test`: 53 tests (engines, grading, Leitner and mastery, saves and migration, unlock rules, content validity, coverage drift). `npm run check`: 0 errors, 0 warnings.
- An end-to-end Playwright bot played missions from every stage kind to the debrief and checked that the save recorded the result. It found and fixed:
  - hash changes dropped during a screen wipe (now queued);
  - stage columns running under the footer at 1366×768 (grid rows now `minmax(0,1fr)`);
  - a sparse Slots layout (now centred, with slot cards);
  - mission apps labelled with the wrong tool;
  - reachable hosts in attack graphs only shown by a pulse, which calm mode turns off (now a static cyan ring), and a reachable goal looked unreachable;
  - attack-graph techniques showed their noise before you chose, which gave the answer away; noise is now revealed in the path log after each choice, and options are shuffled;
  - a Kasa ping from the office lingering over the mission that it started (now cleared on leaving the office).
- Memory: navigating 18 missions in one tab keeps the JS heap at about 5 MB with no listener growth.
- Old Mac: JPEG/PNG fallbacks for browsers without WebP (Catalina Safari), chosen at runtime. Builds target Safari 14 and Chrome/Firefox 90. Quality tiers and calm motion from Phase 2 carry over.
- The containment graph now waits two ticks before spreading.
- **Answer position bug fixed:** every quiz, SIEM, calculator and choice listed the right answer first on screen. Options are now shuffled (DECISIONS 40).
- New stages for thin objectives: a log-source sort in 1.5 (4.9: 2 → 6 of 13 concepts) and a compliance sort in 8.7 (5.4: 3 → 8 of 10).

## Phase 6: Ship ✅
- `README.md` rewritten for players and for adding missions.
- `.github/workflows/pages.yml`: check, test, build with `BASE_PATH`, deploy. Manual (`workflow_dispatch`) only; Pages not enabled because a Pages site is public and the build contains licensed audio.

## Known limits
- The bot cannot judge whether a stage is fun; only a human playthrough can.
- Some objectives are scored through relatively few of their concepts in missions: 5.2 (9 of 26), 4.6 (14 of 36), 4.4 (7 of 17). The rest are reached through Quick Calls, the bank and Cert Check. See the "Concepts" column in `docs/coverage.md`.
- No mobile layout (out of scope).
