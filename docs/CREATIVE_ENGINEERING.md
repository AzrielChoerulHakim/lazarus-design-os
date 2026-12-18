# Creative Engineering Intelligence — Tidebreaker

Research layer, not a new art direction, runtime, plugin, or release gate. The 40 original implementation notes (10 scroll, eight motion, six shader, five spatial, five typography, six interaction) live under `engineeringRecipes` on the existing 12 Reference Atlas mechanisms and 15 Scroll Director systems. No additional selectable IDs, no separate budget. A distinct high-salience effect is still counted under the canonical combined two-mechanism budget; zero remains valid.

## Evidence and rights

Public article descriptions and library documentation reviewed 2026-12-18; article publication dates or retrieval dates identify the source basis, not Git revisions. All entries are **researched / notes-only**, not inspected demo code or browser-tested reproductions. Individual demo exceptions, exact dependency versions and media rights are not verified. No third-party code, fonts, images or shaders are imported. Cost is an engineering hypothesis, not a benchmark. The existing production QA must use the actual target project's source, images and runtime.

[Codrops license](https://tympanus.net/codrops/licensing/) generally permits MIT demo source use unless exceptions apply, but design freebies have redistribution restrictions. Check each actual source file and media item, preserve notices when authorized code is used, and independently author visual identity. GSAP is free to use subject to its current license; do not label it OSI open-source. [Lenis](https://github.com/darkroomengineering/lenis) and [Three.js](https://github.com/mrdoob/three.js/blob/dev/LICENSE) document MIT licenses; review the exact version and any third-party examples. [OGL](https://github.com/oframe/ogl) is a lightweight shader-learning reference. [Motion](https://motion.dev/docs/react-layout-animations) is an optional implementation reference, not a default dependency. [React Bits](https://github.com/DavidHDev/react-bits/discussions/1101) has a Commons Clause condition; do not import it into a redistributable library. Shadertoy is deferred until individual shader rights are known. Scrolltide is neither a dependency nor a source of copied material.

Record authorized source inspection (exact commit/version, file and license notice) in the existing project's reference/scroll plan, and render/QA evidence in existing checks at the reviewed SHA. Do not promote global recipe status based on a client-specific run; researched status is intentional in this version. Notes with uncertain rights never authorize code reuse.

## Routing — no extra work for simple projects

1. Begin with real audience jobs, verified content, adopted direction, device/stack constraints and accessible baseline. Do not trigger this layer for ordinary backend or editorial work.
2. Run existing commands:
   - `node scripts/reference-engineering.mjs suggest --jobs tell-photo-story --evidence licensed-visual-material`
   - `node scripts/scroll-director.mjs recommend --jobs explore-portfolio --evidence licensed-media,verified-sections`
3. Candidate output automatically includes research recipe IDs and purposes for each matched canonical mechanism. Read the full nested records in the existing JSON files. Missing evidence and rejection conditions of the parent still govern; recipe directions are hypotheses, not filters, mandates or new families. Choose none when simplest. No score, runtime auto-install or second selector.
4. Record selected **parent IDs only** in existing plans. Explain the recipe in the implementation field, including evidence, alternative rejected, concrete reader benefit, stack choice, fallback, source basis and QA. If distinct mechanisms are combined, count both; never hide extra effects in a recipe.
5. Reuse the existing visual, mobile, performance, source-rights and release QA. A passing registry check validates metadata, not render performance or legal clearance.

## Implementation practice

| Domain | Start simple | Escalate only when required |
|---|---|---|
| Scroll choreography | Native document/anchors, CSS sticky, measured section geometry | GSAP timeline/ScrollTrigger, Lenis only for justified synchronization |
| Motion/transitions | CSS/WAAPI, deterministic states, native links and history | FLIP or View Transition API with feature detection; Motion if already in React |
| Shader | Static image, CSS mask/gradient | WebGL/OGL/Three.js for an actual GPU-dependent effect |
| Spatial | Layered DOM, CSS perspective, SVG | Camera and scene management for real depth |
| Typography | Semantic responsive type | Decorative splits/masks, aria-hidden copies; no essential words hidden |
| Interactive components | Native links, controls, scroll strip or dialog | Optional gesture/drag and animation with equivalent keyboard/touch path |

Scroll beat sheet: real section ID, purpose, entry/hold/exit, measured travel, stable object, independent fallback. Start from natural scroll; one progress owner, no scroll lock. Calibrate for slow touch, fast wheel, reverse, resize and short viewports. Keep essential claims visible and anchors functional even if movement is disabled.

GPU recipes: measure from DOM where relevant; one render owner; pause hidden/offscreen, cap DPR, reduce workload if needed; release resources on teardown, test context loss and fall back to a meaningful static image. Test hardware actually available; no unsupported guarantee of 60 fps. Recommended performance targets for real user data: LCP ≤2.5s, INP ≤200ms, CLS ≤0.1; a 60Hz frame is 16.67ms, not a guaranteed CPU allowance. Record lab setup separately from field data.

Use existing mobile/anti-generic checks: widths 320, 390, 640, 768, 1024, 1440, landscape, text resize, reflow, reduced motion, touch, keyboard, focus, no JS, navigation and missing resources. Report real observations, not hypothetical passes.

## Direction mappings are hypotheses

Storybook Kartun: scene continuity and restrained character response. Halfmile: pacing, quiet holds, editorial handoffs. Ninth Meridian: depth/camera/material. Cullet: geometric fragments and bounded deformation. MØDE: image and typographic composition. Pencil Sketch Loader: sketch-like reveals and semantic static alternatives. Orbit Timeline: genuine cyclic chronology and spatial labels. The seven catalogue identities and their locks remain unchanged. A recipe can cross families when justified by the actual brief. Review against the actual approved identity, not a reference screenshot.
