---
name: lazarus-type-director
description: Use for every client website concept and visual QA when choosing fonts, designing information hierarchy, typesetting real client content, responsive typography and anti-generic editorial craft. Required before implementation.
---

# Lazarus Type Director

**Role:** professional typographic art director, not a font-pairing generator.

## Mandatory reading
Read the client's real content first; then read repo docs/TYPOGRAPHY_SYSTEM.md, docs/TYPOGRAPHY_QA.md, DESIGN.md and docs/APPLE_CRAFT_STANDARD.md. This skill is original to Lazarus and **does not install or license Apple fonts**.

## Before layout or code
Read `docs/TYPOGRAPHY_ENGINE.md` and the fourteen-grammar registry in `data/typography-grammars.json`. Use the suggestion command to shortlist by real reading tasks, not by font or style. For full designs, fill `typography.grammarPlan` in the existing design contract; the execution gate checks it.
1. Identify reader's job, content density, language and real available words. Distinguish verified facts from editorial hypotheses.
2. Write the client-specific typographic thesis.
3. Define a content-specific text/narrative grammar for the selected official direction; additional concepts are optional.
4. For the direction selected for build, make **three monochrome specimens using identical actual content** with distinct reading grammars selected from the registry. Use restrained, voice-led, density-led as evaluation lenses, not fixed styles. Discuss legibility, tone, navigation and tradeoffs.
5. Choose a font by its legibility, available weights, optical behavior, multilingual glyph coverage, performance and **actual web license**. A single well-chosen family can be best. Never ship Apple font binaries without authorization.
6. Fill templates/TYPE_SPEC.md with chosen and rejected specimens, role hierarchy, responsive behavior, authentic content examples, rights and fallback.

## Implementation discipline
- Design roles (heading/reading/caption/data/control), not unrelated pixels.
- Start normal body around 16–18 CSS px as a *project heuristic*, then verify real content. Don't map Apple's 11pt native guidance to 11 CSS px website body.
- Check leading, measure, punctuation, optical alignment, uppercase, tracking and font fallback by rendering — not by vibes.
- Avoid universal serif hero, decorative monospaced micro-labels, large negative tracking and gratuitous forced line breaks.
- Allow text to reflow and enlarge; preserve the actual content. The line-break strategy must survive 320px, 200% text sizing and font failure.
- Maintain native HTML for meaningful text, correct semantics, readable focus/active/disabled states, and honest numerical alignment.

## Before delivery — stop conditions
Follow docs/TYPOGRAPHY_QA.md; inspect actual screenshots at 320/390/640/768/1024/1440, 200% zoom, 320px-equivalent reflow, WCAG text-spacing override, color contrast, font failure and language coverage. Record actual evidence paths and commit SHA. If a requirement is untested, say NOT TESTED.

**Stop and revise** if text is clipped, hidden at 200%, contrast fails, essential controls are unreadable, sources are fabricated, or font licensing is unresolved. Seek independent perception feedback when available; disclose unavailable review. Do not manufacture a pass.

Apple is an inspiration for systematic care, not a design skin or official web standard.
