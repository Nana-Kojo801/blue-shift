# Blue Shift: art direction

## The look in one line
**"Harmattan Dusk":** painted, cinematic, lived-in. An Accra office at blue hour, warm amber practical lights against deep teal and indigo shadow, with real-feeling security software glowing on top like smoked glass.

## Why this direction
- **Immersion over menus.** Nana wants to feel physically present in the office. Painted environments with real light sources (lamps, monitors, sunset, alarm beacons) make each screen feel like a place, not a page.
- **Warm vs cool tells the story.** Warm amber means people, safety and calm. Cyan means systems and data. Coral/red means threat. The palette reads instantly with the sound off, which helps the 3-second test.
- **Distinctive and local.** An Accra setting with kente-derived geometry gives the game an identity that no stock "hacker green" UI has, and avoids the generic AI-prototype look.
- **Feasible in a browser at 60 fps.** Painted backgrounds are static images (cheap). Life comes from layered transforms, light overlays and small particle counts, not expensive real-time rendering.

---

## Palette

| Token | Hex | Use |
|---|---|---|
| `ink-950` | `#060A14` | deepest shadow, app backdrop |
| `ink-900` | `#0A1222` | panel base (smoked glass, with alpha) |
| `ink-800` | `#101B30` | raised surfaces, table rows |
| `ink-700` | `#18263F` | borders, dividers, inactive chips |
| `ink-500` | `#3A4D6B` | muted text, gridlines |
| `mist-200` | `#C9D6E8` | secondary text |
| `mist-50` | `#EEF3FA` | primary text (never pure white) |
| `teal-600` | `#0F4A55` | deep teal fills, defender zones |
| `cyan-400` | `#4FD1D9` | **primary interactive / systems / defender (blue seat)** |
| `cyan-300` | `#8BE6EA` | hover, highlights |
| `amber-400` | `#F2A541` | **warm light, attention, focus rings, manager seat** |
| `amber-300` | `#FFC874` | glints, sun, coffee steam highlights |
| `coral-500` | `#E8684A` | **threat, attacker seat (red), warnings** |
| `alarm-500` | `#FF3B4E` | critical alerts, alarm pulses |
| `jade-400` | `#5FD39B` | success, allowed traffic, healthy |
| `kente-gold` | `#D9A441` | ornament, kente geometry, premium accents |
| `kente-green` | `#2E7D5B` | ornament secondary |
| `kente-red` | `#B23A2B` | ornament tertiary |

Rules:
- No pure black, no pure white.
- Saturated colour appears only where light is: glows, LEDs, accents.
- Severity scale: info `cyan-400` → low `jade-400` → medium `amber-400` → high `coral-500` → critical `alarm-500`, always paired with an icon shape (circle, triangle, diamond, octagon).

## Typography

| Role | Typeface | Why |
|---|---|---|
| Display: titles, chapter cards, big numbers | **Unbounded** (variable, 500–800) | Wide, rounded-geometric, confident. It has personality, feels contemporary African-tech, and is unlike the default AI-prototype faces. |
| UI: labels, buttons, dialogue | **IBM Plex Sans** (400/500/600) | Engineered, credible for security tools, very legible at small sizes, a slight humanist warmth. |
| HUD labels, tags, table headers | **IBM Plex Sans Condensed** (500/600, uppercase, +6% tracking) | Dense, instrument-panel feel. |
| Data: logs, rules, hashes, headers | **JetBrains Mono** (400/600) | Real terminal feel, clear 0/O and 1/l/I, ligatures off for logs. |

All fonts are self-hosted with `@fontsource`, subset to Latin, `font-display: swap`.

Type scale (px): 11 · 12 · 13 · 14 · 16 · 18 · 22 · 28 · 36 · 52 · 72.
Dialogue: 18 px Plex Sans 500, line-height 1.35, max 2 lines in a bubble.

## Lighting
- **Key light:** warm amber (lamps, sunset) from screen left. **Rim light:** cyan from screen right (monitors). This holds in the painted art (all portraits were generated with this setup) and in the UI (panels get a 1 px cyan top-right edge highlight and a warm inner glow bottom-left).
- **Light as feedback:** UI elements under the cursor gain a soft radial "lamp" glow that follows the pointer (cheap: one transformed radial-gradient layer).
- **Alarm state:** a full-screen red light sweep (rotating beacon) composited with `mix-blend-mode: screen`, at low opacity. Disabled in Calm motion.
- **Bloom:** faked with blurred duplicates on *static* elements only (pre-rendered in CSS, never animated blur on moving elements).

## Materials
- **Smoked glass** (primary window/panel material): `ink-900` at 78–88% alpha, a noise texture overlay at 4%, a 1 px inner highlight (top edge `rgba(139,230,234,.18)`), and a soft outer shadow. On High quality, a `backdrop-filter: blur(14px) saturate(1.2)` on static panels. Low quality uses a solid fill instead.
- **Brushed dark metal** for window title bars and tool frames: a subtle horizontal gradient band with micro-noise.
- **Warm wood** (desk) and **paper** (incident tickets, evidence tags, debrief stamps): warm-tinted surfaces that break up the cool UI.
- **Grain:** a global animated film-grain layer (a tiny noise tile, 4% opacity, stepped at 8 fps). Off on Low quality.

## UI chrome style
- **Windows** in SikaDesk have bevelled corners (8 px chamfer on top-left and bottom-right, cut with `clip-path`), a metal title bar with the app glyph, and three status lamps instead of the macOS traffic lights.
- **Corner brackets:** focusable panels get thin amber L-brackets at the corners on focus, like a HUD reticle.
- **Kente geometry:** a recurring motif built from kente weave blocks (stepped rectangles, zig-zag bands, small diamonds) used as:
  - section dividers (a thin woven band)
  - progress bars (fill with a woven pattern)
  - the loading spinner (a rotating diamond weave)
  - perspective markers (cyan, coral or amber weave strip on mission cards)
- **Chips/tags:** rounded-rectangle pills with a left colour notch and an icon.
- **Buttons:** primary buttons are amber-lit plates with a pressed state that physically depresses (translateY + inner shadow). Ghost buttons are glass. Destructive actions are coral-edged.
- **Data density:** tools are information-dense like real software, with clear hierarchy (size, colour, weight) so they never feel cluttered.
- **shadcn-svelte:** used as the headless/structural base (dialogs, tooltips, tabs, sliders, popovers via bits-ui). Every component is re-skinned with these materials, with no default shadcn surfaces left.

## Iconography
- A **custom SVG icon set** drawn for Blue Shift: 1.75 px strokes on a 24 px grid, rounded joins, one accent fill in an off-centre position (like light catching one face). No emoji, no stock icon font.
- Tool glyphs (Lantern, Gatekeeper, Sonar, Keyring, Post, Sentry, Forge, Loom, Ledger, Relay, Kasa) each have a distinctive silhouette readable at 16 px.
- Severity icons are paired with colour: circle (info), triangle (warning), diamond (high), octagon (critical).

## Character style
- **Painterly semi-realistic bust portraits,** three-quarter view, amber key from left and cyan rim from right, visible brushwork, transparent background. They sit on top of painted scenes.
- **Expression system:** each speaking character has 3–5 expressions (neutral, positive, worried, stern/angry, surprised/relieved). Expression swaps crossfade over 140 ms with a 4 px vertical "breath" bounce.
- **Idle life:** portraits breathe (a 0.6% vertical scale loop over 4 s), sway slightly, and blink. Blinking is simulated with a short brightness dip on the eye band for characters without blink frames. Speaking characters get a gentle bob synced to the typewriter text.
- Inactive speakers dim to 55% brightness and drift 12 px down. The active speaker comes forward.
- **Cast diversity** reflects an Accra fintech: Ghanaian staff of varied ages, a Nigerian lead dev, a Senegalese consultant.

## Environment style
- Painted at 2752×1536 and served at 1920 px wide WebP (Balanced quality) or 1280 px (Low quality).
- Hub scenes are split into **parallax planes:**
  - sky/skyline (slowest)
  - office back half
  - painted-over midground
  - foreground desk
  - UI layers

  On High quality the planes move up to 18 px with the mouse. On Low quality the image is static.
- **Ambient life layers** over the paintings:
  - walking coworker silhouettes (soft-blurred dark shapes with rim light, moving on paths)
  - monitor flicker hotspots
  - server LEDs
  - coffee steam (a few sprites)
  - drifting dust motes in light shafts (Harmattan dust, the signature particle)
  - window sky gradient shift with the game clock

## Motion language
- **Personality:** "confident, physical, quick". Things have weight and momentum but never feel sluggish.
- **Easing:**
  - entrances: `cubic-bezier(.16,1,.3,1)` (expo-out), 320–480 ms
  - exits: `cubic-bezier(.7,0,.84,0)` (expo-in), 180–240 ms
  - UI feedback: spring-like overshoot `cubic-bezier(.34,1.56,.64,1)` for chips and toggles
  - data streams: linear
- **Choreography:** staggered reveals at 30–45 ms per item. Windows open with a scale-from-icon (0.92 → 1) plus a clip reveal of the content. Panels slide 16–24 px, never full-screen swooshes inside a tool.
- **Screen transitions:** a kente-weave wipe (diagonal stepped blocks) between hub and missions, 600 ms. A short "camera push" into the hotspot (scale 1 → 1.06 plus fade) before the wipe.
- **Always moving:** every screen has at least one slow ambient loop (dust, flicker, scroll, breath) and one responsive loop (hover glows, cursor lamp).
- **Feedback beats:**
  - success: jade pulse ring + soft chime
  - failure: coral shake (6 px, 3 oscillations) + low thud
  - critical: red sweep + alarm
- **Performance contract:** animate only `transform` and `opacity` (plus `filter` on static elements, gated by Quality). Canvas for many moving things (packets, particles, intruders). Never animate layout properties. `will-change` only during active animations.
- **Calm motion** (`prefers-reduced-motion` or the setting): no parallax, no shake, no light sweeps. Fades only, durations halved, ambient particles off, essential feedback kept as colour/icon changes.
