# Blue Shift: quality references

One specific reference per category, what we match from it, how we check it, and an honest note on what a browser game can and can't match. **We match the craft (lighting, layering, polish, clarity), not the budget.**

| Category | Primary reference | Secondary |
|---|---|---|
| Environment art | **Citizen Sleeper** (Jump Over The Age) | Disco Elysium |
| Character art | **Hades** (Supergiant) portrait system | Citizen Sleeper |
| UI / HUD design | **Destiny 2** (Bungie) menus and HUD | Cyberpunk 2077 diegetic panels |
| Tool / dashboard realism | **Splunk Enterprise Security** + **pfSense** | Microsoft Sentinel, Nessus, Entra ID |
| Motion and transitions | **Persona 5 Royal** (Atlus) menu motion, tempered by **Hades** | Apple HIG spring motion |
| Music and sound design | **Citizen Sleeper OST** (Amos Roddy) + **Deus Ex: Human Revolution** (Michael McCann) | Hacknet OST, West African guitar/percussion colour |
| Course content | **CompTIA Official Study Guide / CertMaster Learn for SY0-701** | Depth of the major paid video courses |

---

## 1. Environment art: Citizen Sleeper
**What we match**
- Painterly, story-rich backgrounds where light sources tell you where to look.
- Layered depth (foreground framing, midground action, background atmosphere).
- A restrained palette with saturated accents only on light.
- A lived-in feel: clutter that implies people.

**How we check**
- Squint test: blur the screenshot by 20 px. The hotspot or focus area must still be the brightest or warmest region.
- At least three readable depth planes in every hub/scene background.
- No dead zones: every 1/9th of the screen has either detail, light or motion.
- Palette check: sample 10 points per screen. At least 80% must fall in the ink/teal/amber family, with saturated colours only on light sources and UI accents.

**Honest limits:** our backgrounds are AI-generated with Higgsfield using a fixed style prompt and a shared reference image, not hand-painted by an art team. We get consistency by reusing the same reference image and prompt skeleton (`asset-prompts.md`), and fix artefacts by regenerating or cropping. Parallax is 2.5D (image planes), not true 3D.

## 2. Character art: Hades portrait system
**What we match**
- Strong silhouettes.
- Dramatic two-colour rim lighting (we use amber key + cyan rim).
- An expression set per character that does emotional work so the text doesn't have to.
- Active/inactive speaker staging.
- Idle "breathing".

**How we check**
- With dialogue text hidden, a viewer should be able to name the emotion of each line from the portrait.
- All portraits share lighting direction, crop (mid-chest up), and brush texture. Checked side by side in a contact sheet.
- Expression swaps never pop: there is always a crossfade or bounce.

**Honest limits:** Hades portraits are hand-painted with many bespoke expressions. Ours are generated, with expression variants made by editing a base portrait (to keep identity). We ship 3–5 expressions for main speakers and 1–2 for minor ones. No lip-sync or full animation, only breathing, bob and swap.

## 3. UI / HUD: Destiny 2
**What we match**
- Calm, premium hierarchy: big confident type, generous spacing in menus, dense but ordered data in tools.
- Subtle material depth (glassy panels over the world).
- Precise hover/focus states.
- Tooltips that feel designed, not system-default.

**How we check**
- 3-second test (sound off): a new viewer must identify the screen's purpose and primary action.
- Max three type sizes per panel. One accent colour per state.
- Every interactive element has hover, active, focus-visible and disabled states.
- Zero default shadcn/browser styling visible (manual audit of every component).

**Honest limits:** no 3D UI or diegetic world-space panels. Glass blur is reduced or disabled on low-end hardware.

## 4. Tool / dashboard realism: Splunk ES + pfSense
**What we match**
- The *shape* of real tools:
  - SIEM: search bar with pipe syntax, time picker, event histogram, field sidebar with top values, expandable raw events, notable-event queue with urgency, drill-down pivots.
  - Firewall: ordered rule table with interface/zone tabs, action/proto/src/dst/port columns, hit counts, implicit deny.
- Real field names and log formats (Windows event IDs, sshd auth lines, CEF-ish firewall lines, combined web log format).
- Real-style rule syntax (shown alongside an iptables-style preview).

**How we check**
- A security professional's glance test: each tool must be recognisable as its category within 3 seconds.
- Every log line in the game parses with the engine's real parser (unit-tested), so filters behave consistently.
- Field names cross-checked against vendor docs during the Phase 3 accuracy pass.
- Ports and protocols checked against IANA assignments.

**Honest limits:** simplified for play. A small query language ("BQL") rather than full SPL/KQL, a reduced field set, and curated datasets of hundreds of events, not millions. All IPs use RFC 5737 documentation ranges, and all domains are fictional.

## 5. Motion and transitions: Persona 5 Royal, tempered by Hades
**What we match**
- Menus that feel alive and snappy: every transition has character, inputs respond within one frame, and staggered reveals give rhythm.
- From Hades: the restraint to keep motion readable during intense moments.

**How we check**
- No instant pops: every mount/unmount and state change is animated (Svelte transitions / GSAP).
- Input-to-visual feedback in under 100 ms.
- 60 fps target measured with Chrome Performance on 4× CPU throttle. Scripting per frame under 8 ms on throttled CPU. No layout thrash (no forced reflow warnings).
- Calm motion mode reviewed separately.

**Honest limits:** no hand-keyed frame animation. Motion is procedural (springs, easings, timelines). Persona-level stylised flourishes (full-screen graphic wipes) are used only for chapter/mission transitions, not inside tools, where clarity matters more.

## 6. Music and sound: Citizen Sleeper OST + Deus Ex: Human Revolution
**What we match**
- From Citizen Sleeper: warm, melancholic, organic-electronic beds for the hub and investigation.
- From Deus Ex HR: tense, amber-tinted pulsing synths for incidents and bosses.
- A local colour layer: highlife-style clean guitar figures, talking-drum or shaker textures, used tastefully.
- Sound design: soft, tactile UI clicks (not beeps), distinct notification voices per app, satisfying success chimes, low thuds for failure, room tone and distant office chatter in the hub.

**How we check**
- Music is generated with Higgsfield audio (never code-synthesised).
- Loops are edited to loop seamlessly: zero-crossing cut plus a short crossfade baked in, checked by ear and with a waveform at the seam.
- Loudness normalised to about −16 LUFS for music, with SFX balanced by ear against it.
- Ducking under dialogue: −8 dB in 150 ms.
- Every interaction has a sound, and no sound plays more than four times a second (rate-limited).

**Honest limits:** generated music, not a composed soundtrack, so it is curated hard and kept to a small set of strong loops. Mixing is per-cue gain plus ducking, not a full dynamic music system.

## 7. Course content: CompTIA Official Study Guide / CertMaster (SY0-701)
**What we match**
- Depth and accuracy per objective. Correct terminology and acronyms, as the official objectives use them.
- Scenario-style questions.
- PBQ formats (configuration, ordering, matching, log analysis, placement).

**How we check**
- `coverage.md` traces every objective sub-bullet to missions.
- An accuracy pass (Phase 3, step 7) re-verifies every technical claim, port, event ID, rule behaviour, and the CVSS and risk formulas.
- Debriefs use the official term first, then plain language.
- All content is original: no copied course text or questions.

**Honest limits:** not an official CompTIA product. Content is written from the public objectives and general professional knowledge.

---

## Self-review checklist (run before showing any screen)
- [ ] Readable in 3 seconds with sound off
- [ ] No wall of text; dialogue at most 2 lines
- [ ] Something ambient is moving; something responds to the cursor
- [ ] No flat white/grey panels, no default shadcn look, no emoji icons
- [ ] Painted environment visible and lit consistently (amber left, cyan right)
- [ ] Rich, not sparse: every region has detail, light or motion
- [ ] Animations only transform/opacity; holds 60 fps in a throttled profile
- [ ] Calm motion mode still communicates everything
