# Decisions log

Decisions made without asking, per the brief. Format: **decision** — reason (date).

| # | Decision | Reason | Date |
|---|---|---|---|
| 1 | **Target SY0-701**, not the newly launched SY0-801. | Nana is studying for 701, and 701 (English) stays available until 11 June 2027. Objectives are data-driven, so an 801 map can be added later. | 2026-12-09 |
| 2 | **Setting: SikaRail, a payments company in Accra, Ghana.** | The spec suggested a West African fintech. Payments make every incident tangible (money moving), and Accra gives a distinctive, warm visual identity. The name is fictional ("sika" = money in Twi). | 2026-12-09 |
| 3 | **Antagonists: Harmattan (organized crime), Grey Heron (nation-state, hidden), Fiifi (insider at the MSP).** | Covers several 2.1 threat-actor types inside one story and gives the finale a twist. | 2026-12-09 |
| 4 | **Tagline: "One analyst. Every side of the breach."** | Captures the defender/attacker/manager shift in the name. | 2026-12-09 |
| 5 | **Plain Vite + Svelte 5 SPA (not SvelteKit), hash routing.** | Fully static output, the simplest GitHub Pages deploy, and hash routes survive hard refresh with no 404 trick. | 2026-12-09 |
| 6 | **Tailwind CSS v3.4, not v4.** | v4 needs Safari 16.4+ (cascade layers, `@property`, `color-mix`). The old Mac may run Safari 14–15. v3.4 works on much older browsers. | 2026-12-09 |
| 7 | **shadcn-svelte pattern on bits-ui 2 (Svelte 5), re-skinned; components written in the shadcn-svelte structure rather than via the CLI.** | The current shadcn-svelte CLI generates Tailwind v4 classes, which conflicts with decision 6. bits-ui gives the same accessible primitives, and the default look must be replaced anyway. | 2026-12-09 |
| 8 | **GSAP for timelines, Svelte transitions for mount/unmount, CSS keyframes for ambient loops, Canvas 2D for the campus map, packets and particles. No PixiJS.** | PixiJS v8 needs WebGL2/WebGPU, which is risky on an old Mac. Canvas 2D is predictable and fast enough for our sprite counts. GSAP is mature and supports old browsers. | 2026-12-09 |
| 9 | **Howler.js for audio, MP3 assets.** | Handles Safari autoplay unlock, sprite sheets and HTML5 fallback. MP3 works everywhere. | 2026-12-09 |
| 10 | **Fonts: Unbounded (display), IBM Plex Sans + Condensed (UI), JetBrains Mono (data), self-hosted via @fontsource.** | A distinctive pairing that avoids the generic AI-prototype look. Plex reads as credible engineering software. No external font CDN, so it works offline from Pages. | 2026-12-09 |
| 11 | **Higgsfield: use the account's free-trial unlimited image allowance (`use_unlim: true`) for all images, keep the 160 paid credits for music.** | The unlimited allowance costs nothing and expires 2026-12-12. Credits are scarce (160) and music needs them more. Paid generation is never used silently: a rejected unlimited request is reported, not charged. | 2026-12-09 |
| 12 | **Image models: Nano Banana Pro (served as Nano Banana 2) for environments; GPT Image 2.6 (medium, 1k, transparent) for portraits and cut-outs.** | In side-by-side tests, Nano Banana produced the more painterly, moodier environment that matches the art direction. GPT Image 2.6 supports native transparency and identity-preserving edits for expressions. | 2026-12-09 |
| 13 | **Style lock: every image after the first uses the approved hub painting as a style reference, plus a fixed prompt skeleton.** | Keeps environments and portraits in one consistent painted style. | 2026-12-09 |
| 14 | **Images shipped as WebP (1920 px and 1280 px "-lo" variants); JPEG/PNG fallbacks to be generated in Phase 3 for Safari < 14 / Catalina.** | WebP is 5–10× smaller. Safari on Catalina cannot decode WebP, so a fallback is needed for the old-Mac target. | 2026-12-09 |
| 15 | **In-game query language "BQL" modelled on SPL/KQL pipes.** | Close enough that the habits transfer to Splunk/Sentinel, small enough to implement, test and teach. | 2026-12-09 |
| 16 | **All IPs in RFC 5737 documentation ranges; all domains, companies and people fictional.** | Realistic artifacts with zero risk of pointing at real organisations. | 2026-12-09 |
| 17 | **Offensive missions are conceptual simulations: no working payloads, real tool commands, or steps usable against real systems.** | Spec §5 safety requirement. Every attacker mission ends with detection and mitigation. | 2026-12-09 |
| 18 | **Desktop-only layout designed at 1440×900 (old MacBook default), scaling from 1280×720 to 2560×1440.** | The target device is a Mac laptop. No mobile layout (out of scope). | 2026-12-09 |
