# Typography Engine — agent-first decision system

This library extends the existing Typography Direction System. It is not a website template, a font pairing collection, a fixed style for a visual direction, or a taste detector. The seven visual families remain locked; typography grammars are orthogonal, extensible and selected by real reading needs.

## 1. Diagnose
Record actual client copy and source, primary reader task, language/script, density, longest content and a typographic thesis. Choose one or more task tags (scan, read, compare, navigate, explore, follow, decide, verify). Use the catalogue as a working shortlist:
```sh
node scripts/typography-engine.mjs catalog
node scripts/typography-engine.mjs suggest read,verify
node scripts/typography-engine.mjs template
node scripts/typography-engine.mjs check /client/design-contract.json
```
Suggestion order is the number of matched tags, then catalogue order, not an artistic ranking. Read the actual options and select based on the brief, not position in the list. No forced association with industry, art style, font family or official visual direction.

## 2. Explore three reading structures, once
Reuse the three monochrome same-copy specimens required by the existing contract. Select three distinct grammar IDs; explain how reading order, composition and hierarchy change. The restrained, voice-led and density-led lenses are questions to ask, not predefined CSS. Same-family specimens are valid when the structure is genuinely distinct. Do not explore seven site concepts or code three entire sites. Candidate grammars can be adapted, and the chosen structure may borrow a supporting typographic technique when justified.

## 3. Implement the chosen reading grammar
Fill `typography.grammarPlan` in the existing design contract; the chosen ID remains `typography.chosenId`. Use actual content, language and source. Map each specimen by ID, record readingOrder, composition, hierarchy, rationale and tradeoff. Record prior comparison or honest unavailability. Record needed semantic roles with purpose, authentic example, family, source, license, fallback, size rule, leading, tracking, measure and mobile behavior. Use the existing TYPE_SPEC for weights, font feature support, performance, line-break policy and detailed evidence. Do not invent a typeface, assume font license, or force a second family. Titles/body/controls are core website roles; do not add visual labels merely to satisfy a role record. The plan describes real content (including visually understated headings or existing native controls).

## 4. Proof, not just declarations
Inspect optical spacing, readability, long names, numbers, scripts, true italic/weight, responsive measures, loading and blocked font behavior. Follow TYPOGRAPHY_QA.md, actual render inspection and the twelve-dimension anti-generic gate. The validator rejects missing plans, duplicate normalized structures, unknown grammar IDs, mismatched specimen mappings/source and incomplete role decisions. It does not check truth of licensing, pixel equivalence, aesthetic quality or WCAG conformance.

## 5. Scope and migration
The official execution gate requires a grammar plan for new-design at plan and release; standalone historical design contract tools remain readable. Existing scoped UI work does not recreate three proofs unless changing the reading grammar or performing an authorized full redesign. For scoped type changes review affected roles and actual render through the existing type QA and anti-generic audit; record changes in the task evidence. Older full-design records may add the new plan when reviewed for a new release; never invent historical evidence. Use the catalogue for future decisions, not to restyle unaffected projects.
