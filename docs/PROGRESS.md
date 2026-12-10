# Progress

## Phase 1: Research and design ✅
- `docs/objectives.md`: all 28 SY0-701 objectives with sub-bullets and domain weights.
- `docs/research.md`: exam format, PBQ types, learning science, real tools, the offensive side, engagement, browser constraints.
- `docs/game-design.md`: SikaRail world, cast, loop, 11 in-game tools, 9 Shifts and 68 missions.
- `docs/coverage.md`: objective × mission matrix. 0 gaps. Attacker seat in 17 of 68 missions.

## Phase 2: Visual direction ✅ (awaiting approval)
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

## Phases 3–6
Not started. Waiting for approval of Phase 2.
