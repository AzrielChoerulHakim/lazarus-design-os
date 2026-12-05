# MOBILE COMPOSITION & VISUAL QA — LAZARUS
Client / design direction:
Source commit SHA:
Mobile reading order:
Section IDs to test (all, not hero only):
High-risk intersections (art vs text, header vs anchor, fixed vs scroll):
Illustration/crop/focal-point changes from desktop:
Motion state and reduced-motion fallback:

## Required rendered inspection
The official execution gate reads the `mobile` object of `qa/anti-generic.json`; reuse the full-design `qa.mobileInspections` or scoped section ledger. Declare the exact section ID as screenshot `surface`, and state ID as screenshot `state`. See `docs/MOBILE_VISUAL_INTEGRITY.md` for required state IDs and coverage. This narrative can refer to the same evidence; no duplicate report is necessary.
| Section | 320px screenshot | 390px screenshot | Observed collisions / layout | Fix and retest |
| --- | --- | --- | --- | --- |
| Opening | | | | |
| Add each actual section | | | | |

## Broader viewport & state coverage
320 / 390 / 640 / 768 / 1024 / 1440 CSS px; short landscape ≤500px high.
Expanded mobile menu and fixed/sticky navigation:
Normal / reduced-motion state and forward/reverse scroll:
Stable-size animated object markers and observed scale drift:
Clipping ancestors, critical overlap and occluded controls:
Actual touch/menu action observations:
200% text resize, 320px reflow and spacing override:
Buttons and clickable areas:
Portrait/focal point/crop:
Real browser/device and tooling:
Known untested states and physical device/Safari limitations:

## Release judgment
Design quality is an editorial decision based on screenshots. Record a specific observation per section, not “responsive OK.” No automated probe substitutes for visually reviewing the final website.
