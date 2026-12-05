---
name: lazarus-anti-generic
description: Use when designing, revising or auditing a portfolio, landing page or website to avoid generic AI visual defaults through client-specific evidence, structural divergence and rendered QA.
---

# Lazarus Anti-Generic

Read repo root `AGENTS.md`, `DESIGN.md`, `docs/WORKFLOW.md`, `docs/TYPOGRAPHY_SYSTEM.md`, `docs/TYPOGRAPHY_QA.md` and `docs/ANTI_GENERIC_AUDIT.md`. Invoke `lazarus-type-director` when available.

## Before coding
1. List verified client-specific facts and intended audience.
2. Write a concrete identity thesis.
3. Choose one locked visual direction from `data/visual-directions.json`, honoring an explicit client choice. Develop a client-specific structure with content order, composition, imagery, interaction and tradeoff. Alternatives are optional.
4. Record the chosen direction and evidence; compare only real alternatives when they help the decision.
5. Establish the selected direction's reading and typographic grammar; compare three monochrome, same-copy type specimens and fill `TYPE_SPEC.md` before code.
6. Name at least two commonly recurring AI defaults that this project intentionally avoids **and why**; don't ban them universally.

## During implementation
Build for real content, responsive interaction, clear focus states, screen-reader-friendly semantics and reduced motion. Avoid filler work, meaningless animations and copied visual compositions. Implement every visible CTA.

## Review
Run the separate typography gate: font licensing, longest true text, 320px/200% resize/reflow, contrast, text spacing overrides, language, font failure and active/focus states. Inspect actual rendering and use Identity Swap, Structural Skeleton, Rationale and Blind Perception tests. Cite observed evidence. Document what was tested and where. A website looking “Apple-like” is not a shortcut to quality.
