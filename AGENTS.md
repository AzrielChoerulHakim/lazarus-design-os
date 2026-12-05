# LAZARUS DESIGN OS — AGENT RULES

## Mandatory execution entrypoint (2026-12-05)
Read and follow [Official Execution SOP](docs/EXECUTION_SOP.md) for every coding task. The seven [locked visual directions](data/visual-directions.json) are the official catalogue; no new families without owner authorization. Select one official family directly from the client brief or honor the user's selection. Alternative concepts are optional, never mandatory. For existing-site fixes, maintenance and scoped enhancements, preserve the approved direction and use the scoped execution record instead of restarting the full design process. The SOP governs scope, skills, evidence, and delivery; older full-design instructions below apply when a new design or explicitly authorized full redesign is requested. Run `scripts/execution-gate.mjs` before implementation and before claiming release readiness.

## Purpose
This repository is an **agent-first skill integration and executable decision system** for producing client websites. The demonstration website is a secondary research lab, not the product or a client template. The intended result must not read as default AI-generated UI. This is not a guarantee: originality is assessed against the actual client brief and rendered result.

## Required reading, by scope
Use [the portable master skill](SKILL.md) for contextual loading. Items 1–3 establish scope and facts; items 4–7 apply to affected visual surfaces, and reference/scroll reading is conditional. Pure backend, tooling and maintenance tasks do not repeat visual discovery.
1. The client's actual CV, imagery, real work, audience, and the existing project code.
2. [DESIGN.md](DESIGN.md) and [docs/WORKFLOW.md](docs/WORKFLOW.md).
3. [docs/RESEARCH_EVIDENCE.md](docs/RESEARCH_EVIDENCE.md) to understand what is evidence versus our hypothesis.
4. [docs/APPLE_CRAFT_STANDARD.md](docs/APPLE_CRAFT_STANDARD.md) and **[docs/TYPOGRAPHY_SYSTEM.md](docs/TYPOGRAPHY_SYSTEM.md)**. Adopt Apple's discipline of text hierarchy, **not** Apple's fonts or visual skin.
5. **[docs/TONE_OF_VOICE_SYSTEM.md](docs/TONE_OF_VOICE_SYSTEM.md)** and **[docs/MOBILE_VISUAL_INTEGRITY.md](docs/MOBILE_VISUAL_INTEGRITY.md)** — language identity, mobile composition and overlapping-art safeguards.
6. [docs/REFERENCE_ATLAS.md](docs/REFERENCE_ATLAS.md), **[docs/REFERENCE_ENGINEERING.md](docs/REFERENCE_ENGINEERING.md)** and only relevant study notes under `docs/studies/`. Use the 12-mechanism registry to select at most two justified mechanisms, or none when unnecessary.
6a. **[docs/SCROLL_SYSTEMS.md](docs/SCROLL_SYSTEMS.md)** and [lazarus-scroll-director](.github/skills/lazarus-scroll-director/SKILL.md) when a client's reading task justifies scrolling as interaction. Examine the 15-system registry, provenance, actual static fallback and QA before selecting any effect.
7. [docs/ANTI_GENERIC_AUDIT.md](docs/ANTI_GENERIC_AUDIT.md) and **[docs/TYPOGRAPHY_QA.md](docs/TYPOGRAPHY_QA.md)** before delivery.
If a source or project asset is inaccessible, say so. **Never claim to have examined an inaccessible source.**

## Zero-noise visual and copy rule (all Lazarus client projects)
No meaningless details. **Before delivery, inspect the rendered desktop and mobile pages and justify every displayed word, caption, icon, SVG, arrow glyph, serial number, line, ornament and decorative asset.** Keep only details serving a clear reading, interaction, accessibility or client-specific artistic purpose; remove the rest. In particular, never automatically add chevrons/arrows beside textual links, numbered “PLATE” captions, announcements of visual technique, decorative section labels, studio credits on a client's portfolio, or sentences explaining obvious imagery. Avoid superficial “editorial” filler. If a label is necessary for navigation, factual attribution, a real state change or an artistic message, make its purpose explicit and verify it functions. Maintain verified CV content and do not eliminate accessibility metadata or genuine provenance requirements merely to make a screenshot cleaner. This is an additive editing/review rule, not a new design contract or replacement for the current workflow.

## Chromatic identity — no studio default palette (mandatory)
Cream, beige, ivory and warm off-white must never be automatic backgrounds for Lazarus work. Editorial, premium, minimal or artistic does not mean cream. No substitute universal palette either: cobalt, black or white must not become the next default. Before UI styling, explore at least three genuinely different chromatic directions tied to verified identity, audience, media and reading tasks; record the choice and rejected alternatives in DESIGN_DECISIONS.md. Compare dominant surfaces and accent roles against recent Lazarus projects, not just hex values. Use saturated, dark, cool, neutral or expressive colors when evidence supports them. Cream remains permissible only when specifically justified by the client's identity or requested by the client. Audit text/controls, focus, state colors, imagery and SVGs across all surfaces for contrast and mobile coherence. A repeated palette with no client-specific rationale is an anti-generic review failure. Do not recolor existing projects solely to satisfy this rule without user authorization.

## Decision hierarchy
User intent and factual content > audience needs > identity-specific structure > accessibility and usability > coherent craft > meaningful motion > decoration.

## Executable decision record (v4)
Read [docs/ORIGINALITY_PROTOCOL.md](docs/ORIGINALITY_PROTOCOL.md) and [docs/DESIGN_CONTRACT.md](docs/DESIGN_CONTRACT.md). Keep `design-contract.json` in the client repository. Use `scripts/design-gate.mjs` to initialize and check it at `brief`, `design` and `release` stages. Brief validation comes before UI; design adds actual type artifacts; release adds source-bound QA evidence. Follow the same process manually if Node is unavailable and record that limitation. Never interpret a complete contract as proof of originality or accessibility.

Trace dominant decisions to verified fact IDs. Define one client-specific signature decision, its audience benefit and fallback. Compare content order, reading grammar and interaction against alternatives and available previous work. Fix structural sameness before polishing. Keep the studio's own surrealist branding separate from client art direction. At the first substantial rendered section, critique desktop/mobile before extending the whole page.

## Mandatory design process
- Identify **verified client truths** (names/dates/projects/claims only when supported by the source).
- Write a **one-sentence identity thesis** that makes an unusually specific site concept defensible.
- Select one of the seven locked visual families. Record its official ID and one client-specific concept with verified evidence, content order, reading grammar, media, interaction and tradeoff. Alternatives may be explored only when the brief genuinely needs them; never require seven proposals or reject six imaginary alternatives.
- Study 0–2 relevant reference **mechanisms** using `lazarus-reference-atlas` and `data/reference-mechanisms.json`. A simple page may need none. Record evidence, source basis, recognizable signatures to exclude, fallback and mechanism-level QA with `docs/REFERENCE_ENGINEERING.md`. If original code is not available, use technical notes only; don't pretend to have inspected the source.
- **Scrolling systems gate (if motion or scroll interaction is considered):** use `lazarus-scroll-director` and `data/scroll-systems.json`. Select zero or one dominant plus at most one supporting system, and keep **two high-salience mechanisms maximum project-wide**, including Reference Atlas. Record verified facts, reason for rejection, static/mobile/reduced-motion treatment and `scroll-plan.json`; check with `scripts/scroll-director.mjs`. A scroll effect is not a substitute for content strategy.
- **Typography gate before UI code:** run `lazarus-type-director` (or manually read its skill and follow the same procedure). For the chosen direction define its typographic/reading grammar and prepare **three monochrome type specimens with the same verified client text**. Complete `TYPE_SPEC.md` from the template: actual font licensing, roles, leading/measure/tracking, number styles, fallback, responsive reflow and language coverage. Do not choose a universal sans+serif pair by habit. Never redistribute Apple font files without authorization.
- **Tone-of-voice gate before implementation:** derive language, formality, pronouns and vocabulary from the client's verified identity and audience, not from the visual template. Fill `voice` in the contract, create the client `TONE_OF_VOICE.md`, draft opening/evidence/action copy, and flag unapproved first-person wording as an editorial proposal. Use `lazarus-voice-director` when available.
- **Mobile visual integrity before implementation:** specify real section IDs, reading order, illustrated-object/focal crop policy, risk areas and reduced-motion fallback in `mobile`. Recompose rather than merely shrink desktop. Use `lazarus-mobile-integrity` when available.
- Give each high-salience animation a job: feedback, spatial continuity, demonstration, or narrative comprehension. For scroll-linked motion test reverse direction, short-height, keyboard/deep links, no JS, mobile recomposition and reduced motion as specified in `docs/scroll-systems/QA_MATRIX.md`. User input must not be blocked by nonessential motion.
- Implement and inspect. Screenshots at 320, 390, **640**, 768, 1024 and 1440 CSS px; include short-height, keyboard, touch, reduced-motion, **200% text resize, 320px-equivalent reflow, text-spacing override, contrast and missing-font fallback**. Treat computed CSS font values and screenshots as evidence, not proof of subjective legibility or originality.

## Tone of voice and mobile release blockers
No invented personal speech, ungrounded credentials, tone switches, or unapproved attribution stated as fact. No essential reading content colliding with illustration, sticky/fixed UI or animation. Inspect **every** section at both 320 and 390 CSS px with screenshots and notes; verify the larger widths and short landscape too. The optional `scripts/mobile-visual-audit.mjs` is a heuristic, never a substitute for human screenshot review. Release must include `voice-claims`, `voice-consistency`, `mobile-visual-overlap`, `mobile-navigation-fit`, `mobile-motion-stability` and `mobile-art-direction` reviews.

## Typography-specific release blockers
Essential words clipped or illegible; 200% enlargement loses information; reflow requires horizontal reading of ordinary prose; WCAG AA text contrast fails; license or fallback is unknown; artificially tiny captions conceal genuine evidence. Follow [Typography QA](docs/TYPOGRAPHY_QA.md). Apple-native 11pt/44pt tips are not CSS pixel mandates.

## Mandatory anti-generic release gate
For any UI or motion task, use the [structured audit](docs/ANTI_GENERIC_AUDIT.md) and [report template](templates/anti-generic.json). Record all twelve dimensions against actual render evidence in `qa/anti-generic.json`; the official execution gate blocks absent, incomplete, stale or failing audits. Do not claim visual approval from code alone. Existing identities and approved palette remain binding for scoped fixes. The gate does not require unrelated redesign or seven proposals.

## Generic-default failure modes
Interchangeable headlines; centered hero + two CTAs + repeated rounded cards; all-caps eyebrow labels everywhere; arbitrary 01/02/03 numbering; random blur, glow or glass; identical fade-up on every section; repeated portfolio cards with invented accomplishments; scroll-jacking; changing fonts/colors without changing underlying page anatomy.

These are **diagnostics, not hard aesthetic bans**. A component may be correct if purpose and content justify it. Never replace generic SaaS with generic Apple, generic brutalism, or generic editorial.

## External skills
Use [docs/SKILL_REGISTRY.md](docs/SKILL_REGISTRY.md) as a map, not as automatic authority. Apple HIG is primarily platform guidance. GitHub community skills are not official Apple publications. Do not paste their unverified claims, tokens, or code into client projects blindly.

## Delivery contract
Keep decisions, voice, mobile inspection and type QA as internal source-bound evidence; for the Lazarus client handoff, return only the requested live GitHub Lab preview and deployable ZIP unless asked for other reports. Provide working implementation; clear links to actual code; `DESIGN_DECISIONS.md`, a completed `TYPE_SPEC.md`; a candid visual + typography QA report tied to a tested commit SHA, remaining limitations, and steps to reproduce. No dead CTA, lorem ipsum, fake projects, unlicensed assets, or untested claims about accessibility/performance.
