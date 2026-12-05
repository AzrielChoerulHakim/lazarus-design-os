# Lazarus Mobile Visual Integrity System
**Mobile is a composition, not a compromise.**

Desktop may be excellent while mobile contains overlapping illustrations, clipped labels, awkward focal crops or motion-induced collisions. A layout merely fitting within a viewport is not an art-direction pass.

## Plan before implementation
In `mobile` in `design-contract.json`, record:
- `readingOrder`: hierarchy and content sequence on small screens.
- `sections`: real IDs for **every** homepage section (not just hero), used to enforce review coverage.
- `riskAreas`: specific likely collisions (e.g. scene foliage with a heading, portrait with CTA, fixed header with anchor).
- `illustrationPolicy`: whether art moves, crops, changes layer, changes scale or disappears on phone **without losing essential content**.
- `motionFallback`: layout in motion, when paused, and with `prefers-reduced-motion: reduce`.
- `spec`: a file with the real mobile composition plan; use the client copy of `templates/MOBILE_VISUAL_QA.md`.

Desktop layout can be substantially recomposed for mobile. Prioritize identity-specific storytelling, but keep essential reading material separate from decoration. If there are no illustrations, state the actual risk (tables, nav, chart legend, long names).

## Coverage: every real section, multiple conditions
Use screenshots at 320, 390, 640, 768, 1024 and 1440 CSS px plus short landscape (height at most 500 CSS px). At **both 320 and 390 px**, record a per-section `qa.mobileInspections` item:
```json
{"section":"experience","width":390,"path":"proof/experience-390.png","status":"pass","notes":"Illustration moved below heading; text and CTA remain unobscured."}
```
A single hero shot or a full-page scrollWidth check does **not** establish that all sections are visually safe. Each inspection must be based on a real rendered image, include a concrete observation, and name the reviewed source commit.

Check normal scroll, fixed/sticky navigation, menu open, interactive panels, loading states, 200% text enlargement, narrow reflow, slow font loads, and reduced-motion. Check tappable controls and actual text length. Include both portrait and landscape where relevant.

## Mandatory mobile integrity release record
For every UI/motion release, extend the existing `qa/anti-generic.json` with `mobile` (schemaVersion 1). This is an additive evidence gate, not a second anti-generic report. For a full new design, reuse `design.mobile.sections` and `design.qa.mobileInspections`; leave `mobile.sections` and `mobile.inspections` empty. For scoped UI/motion work, declare affected section IDs and adjacent surfaces in `mobile.sections` and record each section at 320 and 390 CSS px in `mobile.inspections`, using the same row shape shown above. Each section screenshot must also be declared in the anti-generic `screenshots` array with matching width and `surface` equal to the actual section ID. Reuse the same actual image file, not a duplicate capture. Store all shared captures under `qa/`.

Record `mobile.device.mode` (`emulated`, `physical`, `mixed`), `details` (actual browser, version, OS, viewport and device), and `limitations` (including physical iOS/Android or Safari not tested, when applicable; say none only when genuinely appropriate). Emulation is not physical device certification.

For each 320 and 390 CSS px width, record observed passes in `mobile.states` with `id`, `width`, `path`, `status`, `notes` for:

| State ID | Test |
| --- | --- |
| `normal-scroll` | Real forward/reverse scrolling; geometry, reading order, overlap and clipping. |
| `navigation-touch` | Menu open/closed, anchor positions, focus and real tap paths. If no menu, test actual navigation/controls. |
| `long-content` | Actual longest headings, labels, names and data; no truncation of essentials. |
| `text-resize` | 200% text enlargement and narrow reflow; record method and effective CSS viewport. |
| `spacing-override` | WCAG text-spacing override without lost information or controls. |
| `reduced-motion` | Actual reduced-motion preference; content and core actions remain available. |
| `motion-stability` | Inspect mid-motion, reverse scroll and resize; stable character/illustration geometry. If no motion, verify static state explicitly. |
| `landscape` | One short landscape viewport (height ≤500 CSS px); navigation, clipping and reachability. |

The first seven states are required at both widths; landscape is recorded once. Declare each state screenshot in `screenshots` with matching width and `state` equal to its ID. Example: `{ "width":390, "height":844, "surface":"navigation", "state":"navigation-touch", "path":"qa/nav-open-390.png" }`. Actual interaction observations are mandatory in notes; one static screenshot does not prove dynamic behavior. Missing, failed, untested, duplicate, wrong-width or wrong-state evidence blocks the official execution release gate. Older records remain readable but new visual releases require the mobile review. Nonvisual tasks do not recreate it.

## Executable geometric probe (diagnostic)
```sh
npm install --no-save playwright
npx playwright install chromium
node scripts/mobile-visual-audit.mjs http://localhost:8000 --output screenshots/mobile
```
Add `data-lazarus-section="experience"` to important page sections; put `data-lazarus-critical="experience heading"` on readable headings/copy/CTAs and `data-lazarus-decoration="floating foliage"` on potentially overlapping decorative layers. The probe captures seven reduced-motion viewport images and marked sections at 320/390, then samples normal-motion scrolling at 0, 50, 100, 50 and 0% on both narrow widths. It flags document overflow, own/ancestor clipping, hidden marked essential content, critical-to-critical intersections, marked decoration overlap, and center-point hit-test occlusion of marked controls. Add `data-lazarus-stable="unique-character-id"` only to objects whose rendered size must stay constant during motion at a fixed viewport; the probe compares visible bounding boxes across normal-motion samples (2 CSS px tolerance). Do not mark intentional scaling objects stable. Mark only content that must be visible in the sampled state, not intentionally collapsed inactive panels. Use unique stable IDs and section IDs.

**Limits:** Automated geometry is a bounded diagnostic, not complete visual testing. Intentional layering, transformed bounding boxes and legitimate clipping may produce false positives; unmarked components, animation frames between samples, pointer-events-none overlays, contrast, aesthetic hierarchy and complex masks may evade it. The CLI uses Chromium, does not exercise actual touch menus or simulate physical Safari, and is not a substitute for target-specific interactive tests. Adjudicate every finding with concrete screenshots and notes; do not hide failures by removing essential markers. The script's clean result always means **manual-review-required**, never “mobile approved.” Inspect screenshots independently.

## Fix order
1. Identify the affected section and exact viewport/state.
2. Recompose **content order, layering, and illustration placement** before changing arbitrary offsets.
3. Rework responsive type sizes and measures; never sacrifice readable text to preserve an illustration.
4. Re-test menu, long headings, contact actions and motion states.
5. Capture new evidence for **the same reviewed commit** and update the inspection record.

## Release blockers
- Critical text, navigation or controls overlapped, clipped, truncated or unreachable.
- Forced horizontal prose reading at 320px, unusable zoom or keyboard focus.
- Any section missing observed 320/390 inspection evidence.
- Motion producing temporary collisions or hiding essential information, without a usable reduced-motion/paused path.

The CLI records coverage and evidence, not visual beauty. A human checks composition, contrast, crop intention, and whether the responsive art direction has retained its identity.
