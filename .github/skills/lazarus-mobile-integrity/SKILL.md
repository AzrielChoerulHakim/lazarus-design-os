---
name: lazarus-mobile-integrity
description: Design and verify mobile-specific compositions so decorative imagery never overlaps essential UI, text or actions.
---
# Lazarus Mobile Visual Integrity
Read `docs/MOBILE_VISUAL_INTEGRITY.md` and `docs/TYPOGRAPHY_QA.md`. A media query is not a visual quality review.
1. Identify all actual sections, reading order and overlap risks before coding; record the mobile contract.
2. Recompose art, focal crops, labels and sticky elements independently from desktop when necessary.
3. Render 320, 390, 640, 768, 1024, 1440 and short landscape; inspect every section at 320 and 390 in addition to full-page views.
4. Use `scripts/mobile-visual-audit.mjs` with marked sections, critical content, decoration and uniquely marked stable-size objects as a **heuristic**. Review reduced-motion captures and bounded normal-motion forward/reverse samples. Inspect real screenshots, ancestor clipping, control hit-testing and intentional vs accidental resizing. Do not treat Chromium emulation as physical device testing.
5. Exercise menu/touch, normal and reduced motion, real long content, 200% resize, spacing override and short landscape. Fill the mandatory `mobile` review in `qa/anti-generic.json` for all visual releases; reuse the full design's `qa.mobileInspections` or declare affected sections for scoped changes. Link state/section screenshots and disclose actual device limitations. Fix collisions before delivery.
