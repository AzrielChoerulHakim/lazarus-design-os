# Scroll Choreography — optional authoring layer

The fifteen system IDs remain unchanged. These six original composition recipes combine beats, state and transitions within an already selected system. They are not six extra high-salience mechanisms, new visual directions, CSS themes, or proven third-party implementations. If a recipe adds a distinct reader-facing mechanism, count it in the existing project-wide limit of two. Use none when ordinary reading works better.

| Recipe | Reader benefit | Compatible starting systems | Choreography | Mobile/reduced-motion baseline |
|---|---|---|---|---|
| Chapter Relay | Follow a continuous argument across sections | chapter-index-sync, sticky-evidence-exchange | A meaningful cue passes between chapters; previous context resolves before next starts | Adjacent inline figures and native chapter anchors |
| Journey Companion | Orient readers during a long process or illustrated story | svg-journey-trace, sticky-evidence-exchange | One character moves between safe resting anchors as real beats change; gesture reflects content | A small static scene at each relevant chapter; no obstructive overlay |
| Object Continuity | Understand that successive details belong to one artifact | spatial-zoom-transit, aperture-mask-reveal | Preserve object identity through entry, focus and release; geometry is remeasured on resize | Inline overview plus detail, full caption and direct link |
| Evidence Counterpoint | Compare a claim with the evidence as it becomes relevant | data-linked-scrub, sticky-evidence-exchange | One canonical evidence ID synchronizes text, figures, emphasis and annotation | All evidence visible in a linear sequence; no fictitious values |
| Scene Breathing | Read rich illustrations without perpetual movement | depth-parallax-theatre, object-sequence-scrub | Sparse entrance, stable reading hold, exit; idle scenes pause | Static composition; text remains native and unobstructed |
| Reversible Reveal | Compare meaningful before/after or text changes without losing context | before-after-wipe, typographic-disclosure | Deterministic scrub; both endpoints reachable without animation | Side-by-side or stacked comparison; full text visible |

Use [Creative Engineering Intelligence](../CREATIVE_ENGINEERING.md) to find optional measured holds, finite navigation, depth and camera recipes mapped to the existing systems. These are independent engineering suggestions from public documentation, not source-inspected implementations.

## Author the beat sheet before animation
Write real chapter IDs in DOM order. For each beat record: reader question, actual content/evidence, entry condition, what changes, what stays fixed, quiet reading hold, exit condition, static alternative and failure case. Use measured geometry, not an arbitrary vh budget. A beat is not a new paragraph invented to fill an animation. Do not hide headings or claims until the user scrolls to a particular percentage. Refresh, hash navigation, rapid reverse scrolling and restored browser history must land in the right state without a long replay. Never force a scroll position or lock the user's input to finish a scene.

## Character choreography
Use a single persistent visual identity with an explicit owner, anchor geometry, resting pose, optional gesture and exit state. Characters may cross section boundaries without a visible frame, but never carry essential content only in their movement. Place safe resting anchors clear of real text and touch targets at 320 and 390; choose inline recomposition when a floating actor does not fit. Use a fixed-size wrapper with translation-only movement for characters whose apparent size must stay constant. Animate pose inside the wrapper only if its outer geometry remains stable. Mark that wrapper data-lazarus-stable. Intentional scaling requires separate rationale and collision tests; do not mark intentional scale as fixed. Gestures and tap interactions must remain optional, interruptible and meaningful, with equivalent keyboard controls if interactive. Do not make a character chase the pointer, obstruct navigation, or run an endless requestAnimationFrame loop for decoration.

## Optional original primitives
`lib/scroll-choreography.mjs` exports:
- `compileChoreography({beats,tracks})`: validates unique IDs, strictly ordered normalized beat boundaries starting at zero, keyframe endpoints 0/1, finite coordinates, opacity and scale, and fixed-size policy. Returns immutable records. At most 100 beats, eight actor tracks, and 100 keyframes per track are defensive data limits, not a visual budget or recommendation.
- `sampleChoreography(compiled, progress, {reducedMotion})`: returns deterministic active beat and linearly interpolated actor geometry from a single normalized progress. Arbitrary seeking and reverse scroll return the same state for the same position. Reduced-motion returns static mode and no animated actor transforms; the host must actually restore the normal semantic DOM and static visuals.
- `createFrameCoordinator({requestFrame,cancelFrame})`: one event-driven queued frame, all registered geometry reads before writes, pause/resume and disposal. Host supplies passive scroll/resize listeners, visibility and reduced-motion handling; invalidates geometry on font/image/resize changes and removes listeners when disposed. Pause when hidden or all relevant scenes are offscreen. This is an optional utility, not a full animation renderer or scroll event adapter.

Example (synthetic coordinates, not a production preset):
```js
import { compileChoreography, sampleChoreography } from './scroll-choreography.mjs';
const scene = compileChoreography({
  beats: [{id:'intro',at:0},{id:'evidence',at:0.35},{id:'conclusion',at:0.85}],
  tracks: [{id:'guide',sizePolicy:'fixed',keyframes:[
    {at:0,x:0,y:0,opacity:1,scale:1},
    {at:0.35,x:80,y:20,opacity:1,scale:1},
    {at:1,x:120,y:60,opacity:1,scale:1}
  ]}]
});
const state = sampleChoreography(scene, 0.5);
```
Measure real anchors in the host, rebuild on layout change, and convert coordinates into the actual actor's local positioning space. Use one shared progress source, not one timer per layer. CSS/native mechanisms remain preferred when sufficient. No CSS, source imagery, or JS framework is bundled.

## Acceptance
Record actual chapter geometry, reverse/seek/deep-link behavior, keyboard and touch, short heights, 200% zoom, mobile section collision and size stability, no JS, reduced motion, missing resources, paused hidden/offscreen scenes, memory/frame diagnostics and cleanup after route transitions. Reference existing scroll QA and anti-generic/mobile evidence instead of duplicating screenshots. The pure tests verify arithmetic and scheduling semantics, not performance, animation appearance, GPU cost, or physical-device behavior. A real client implementation requires real browser testing and human visual inspection.
