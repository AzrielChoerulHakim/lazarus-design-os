# Anti-AI-Generic Audit

**Goal:** judge distinctiveness and usefulness, not detect AI authorship. A project can use familiar patterns appropriately; novelty without usability does not pass.

## Mandatory evidence to inspect
- Final screenshots at 320, 390, **640**, 768, 1024 and 1440 CSS px, plus short viewport; section-by-section 320 and 390 mobile inspection notes; align each screenshot to the exact reviewed commit.
- Actual project content and client source mapping; client-specific voice profile and approved/draft attribution status.
- Navigation, keyboard, touch, focus, escape, text zoom 200%, reduced motion.
- Review the chosen structure against the verified brief and recent Lazarus client work when available; compare alternative concepts only if actually considered.
- Completed **[TYPE_SPEC](../templates/TYPE_SPEC.md)** with three grayscale, same-copy type specimens for the selected direction, verified font rights and fallbacks.
- Evidence from **[Typography QA](TYPOGRAPHY_QA.md)**: 200% text resize, 320px-equivalent reflow, text-spacing override, measured contrast, language/longest-title behavior and font-blocked mode.

## Mandatory structured release gate

For every new design, visual revision, or task changing UI/motion, complete `qa/anti-generic.json` using [the blank template](../templates/anti-generic.json). The official execution gate requires this report, not a generic `pass` note. Bind it to the exact `project.repository` and `qa.commit`, describe the inspected scope, reviewer and actual browser/device environment. Each required dimension records a concrete element or surface, observed behavior/appearance, source or audience-task rationale, disposition (what was retained, removed or corrected), and references to actual declared screenshot paths. All twelve dimensions must pass; `needs-work`, `critical`, `not-tested`, missing or duplicate dimensions block release. No average score can compensate for a failure. Inspect absence explicitly for unused SVG or motion, rather than marking the dimension N/A. Never fabricate a review or compare imaginary projects.

For full design record 320/390/640/768/1024/1440 CSS px plus short landscape (height ≤500 px); scoped UI/motion tasks record at least 320/390/1440 and short landscape, covering affected surfaces and adjacent flows. Reuse genuine QA screenshots under `qa/` rather than recapturing them for the report. Every screenshot entry has `width`, `height`, `surface` (route/section/state) and a unique `path`; dimensions reference those paths. Evidence must exist, stay within the client repo, and have a matching PNG/JPEG/WebP file header; capture after committing implementation. The header check does not authenticate the capture or decode its pixels. Report `comparison.status` as `observed` or `unavailable` with concrete notes. Missing prior projects/independent reviewers are disclosed, not a reason to invent evidence. Set the execution plan check `id: anti-generic`, `status: pass`, `evidence: qa/anti-generic.json` only after actual review and correction. Run `node scripts/execution-gate.mjs check /client/execution-plan.json --stage release`. Pure nonvisual maintenance does not trigger this visual gate. The existing design/typography/mobile gates remain additive. Fill the nested `mobile` review under [Mobile Visual Integrity](MOBILE_VISUAL_INTEGRITY.md) for every UI/motion release; use the same screenshot list and reuse the full-design section ledger. A green structured record cannot prove artistic merit, screenshot authenticity or accessibility.

## Twelve dimensions: editorial rubric
Use the IDs below in the report. Assess actual rendered decisions; stop on unresolved `needs-work`, `critical` or `not-tested`.

| Dimension | Strong evidence | Critical failure |
|---|---|---|
| `identity` — identity specificity | Layout and language follow verified personal work | Swap the name and the site fits anyone |
| `structure` — information architecture | Page anatomy follows audience tasks | Universal hero → cards → CTA regardless of content |
| `typography` — typography | Same-copy specimen comparison; content-driven type roles; verified font rights, measure, optical spacing, responsive/zoom/fallback QA | Big serif + micro-mono preset; cramped labels, missing glyphs, contrast failure, content clipping |
| `asset-rights` — asset authorship | Meaningful, licensed real imagery / documents | Fake credentials, stock cliché, copied artwork |
| `motion` — interaction purpose | Feedback or meaningful narrative; interruptible | Decorative fades everywhere; scroll blocked |
| `cohesion` — cohesion | Typographic/image/motion system connected | Attractive fragments that don't make a whole |
| `usability` — usability/craft | Tested devices, keyboard, zoom, motion | Layout overlap, clipped text, dead actions |
| `voice` — tone of voice | Natural, grounded diction and consistent pronouns supported by the reader and client's source material | Generic AI slogans, invented client speech or unsupported professional claims |
| `mobile` — mobile visual integrity | Intentional small-screen composition, every section observed at 320/390, art kept clear of content | Illustrations hide headings, clipped CTA, collapsed nav, collisions during motion |
| `palette` — chromatic identity | Surface, text, accent and state roles tied to source/reader; contrast and imagery coherent | Studio-default cream, purple gradient, or other recycled palette without purpose |
| `purpose-noise` — intentional design | Every decorative and functional element serves content, reading, interaction or specific artistic thesis | Filler labels, empty cards, random outlines, arrows, gratuitous glows or meaningless numbers |
| `svg-illustration` — visual authorship | Purposeful geometry/illustration, style consistency, clear provenance, responsive placement, accessible semantic treatment | Generic blobs, waves, circuit lines, random icons, copied art or visual clutter without justification |

## Chromatic and illustration adversarial checks
- Compare dominant surfaces, accents, text roles, contrast and states against the actual client identity and available previous work. For new design follow the three chromatic hypotheses in AGENTS.md (quick color studies, not three website concepts); for scoped edits retain approved palette unless authorized. No color is inherently generic; unexplained repetition is the failure.
- Remove each decoration, SVG, illustration, label or effect in a temporary review state. If nothing meaningful is lost, remove it unless its client-specific artistic role is demonstrable. Inspect asset provenance, meaningful alternative text or decorative aria-hidden treatment, and mobile placement. Do not ban SVG, illustration, minimalism, cards, or gradients as categories.
- Compare typography after replacing fonts and removing colors: verify content-driven reading order, distinct role hierarchy, measure and genuine client voice. Use the existing type QA; do not create a universal typography preset.

## Four adversarial tests
1. **Identity Swap:** hide name, logo and portrait. Is the profession *and the individual work* still present in the experience?
2. **Skeleton:** strip colors, fonts, effects and images. Does information flow differ meaningfully from recent projects?
3. **Rationale:** for each dominant decision, write `choice → client evidence → user benefit → tradeoff`. If unsupported, revise.
4. **Blind Perception:** show screenshots and working pages to independent people, ask why something feels original/generic; collect reasons, not only ratings.

## Typography adversarial tests
- **Font removal:** turn off custom fonts and brand colors; does the hierarchy still communicate the client's authentic work?
- **Content stress:** replace short samples with the longest true client names, headings, dates and paragraphs; can they still be read without ellipsis or tiny text?
- **Type-copy:** compare across recent projects; are the same massive display, all-caps micro-labels and negative tracking reused without a functional reason?
- **Zoom override:** inspect 200% enlargement, 320px equivalent reflow, line-height 1.5, paragraph margin 2em, letter spacing 0.12em and word spacing 0.16em. The override is a *robustness test*, not required default styling.

## Mobile and voice adversarial checks
- Remove illustration layers at 320 and 390: is reading order still meaningful? Restore them: does any decoration obscure a heading, link, portrait, focus ring or CTA?
- Test every section individually, including mobile nav-open, short-height landscape, animation mid-frame, text zoom and reduced-motion.
- Remove color and font styling from the copy: is it still human, accurate and appropriate to the client? Would it fit a wholly unrelated person with only the name replaced?
- Do not treat `scripts/mobile-visual-audit.mjs` as a visual pass. Its rectangle-based overlap hints and screenshots need a reviewer.

## Non-negotiable ship blockers
Fabricated client claims; inaccessible essential controls; broken responsive layout; missing focus where keyboard action is expected; broken core navigation; missing source rights for assets/fonts; content removed merely to keep a pretty screenshot; unsupported client voice/quotations; mobile artwork obscuring content or important controls; **essential type below applicable contrast, cropped at 200% resize, unreadable navigation or forced horizontal prose reading at 320px equivalent reflow**.

## Corrective order
First change **concept / structure**, then the verified text/content treatment and **typographic reading grammar**, then imagery/interaction, and colors/borders/details last. Replacing one font family or shrinking text cannot rescue a weak information architecture. Recoloring alone never resolves a structural sameness problem.

## Delivery record
Copy [the review template](../templates/REVIEW_REPORT.md). Every claimed check must include a device/viewport, observed result and status. If a browser was not available, mark visual QA **not verified**, never “passed.”
