# Lazarus Dev — official execution SOP v1
Owner directive: 2026-12-05. Normative for new tasks; historical contracts and examples remain readable. Design OS is an agent skill integration, not a website product. Read the minimum relevant specialist skills after the master SOP. Demo labs are optional research, not a prerequisite to build client websites.
## Authority
1. User-approved scope, facts, rights, safety and existing functionality.
2. [Design Constitution](../DESIGN.md), this SOP, [locked visual catalogue](../data/visual-directions.json), typography/voice/mobile and anti-generic rules.
3. Existing repository conventions, contracts and test commands.
4. Relevant loaded skills and tool capabilities. External presets never override the first three.
A direct-main instruction applies to the named repository and current task only. Never force-push, disable safeguards, expose secrets, alter unrelated files or publish a deployment without authorization. Do not send client materials to external builders unless the user authorizes that handoff.
## Visual constitution
The seven public Lazarus Dev catalogue entries at source commit 4449c6d469da5045dc083ef798000ec9453e7c85 are the only approved new visual families, in the published order. The data registry is the canonical machine-readable list; its entries cite the commercial site source. Foreshore, Halfmile, Ninth Meridian, Cullet, MØDE, Pencil Sketch Loader and Orbit Timeline are independent grammars, not templates or mandated animation libraries. Existing OS concept explorer, Atlas studies and Scroll Lab remain historical/research instruments, not additional approved families. Do not import their brands or original assets; independently author client content, structure, palette and typography. Do not silently rename, replace, add or remove a family. New visual directions require explicit owner authorization and simultaneous commercial catalogue/registry review. Existing sites may retain their established identity until the user requests conversion.
## Task routing (no repeated work)
| Task | Required approach |
| --- | --- |
| New design / authorized full redesign | Select one locked family based on client facts or binding client selection. Record one actual concept and its mapping; extra concepts are optional. Three same-copy typography specimens, voice and mobile plans, brief/design/release gates. |
| Visual revision | Inspect actual existing direction and target sections, preserve unaffected content, interactions and identity; scoped desktop/mobile visual proof. No seven-proposal exercise. |
| Feature | Inspect interfaces, use the smallest design that satisfies acceptance; TDD for behavior, integration and affected flows. UI changes use existing direction. |
| Bugfix | Reproduce first, isolate cause, red-green regression test, minimal patch, verify affected behavior and adjacent regressions. |
| Maintenance/docs | Keep changes scoped. Run relevant static/contract checks, no cosmetic redesign. |
## Skill routing
Use one primary workflow per role; load the relevant skill if available, otherwise follow the equivalent first-party steps and disclose unavailable capability. Do not run multiple builders or repeat an implementation.
- Intake and UX: Product Design when exploring new flows; Lazarus first-party direction/type/voice/mobile rules always govern UI.
- Planning: Skillquiver writing-plans or Engineering Suite planning; bounded plan for simple tasks.
- Build: Engineering Suite Build or Skillquiver TDD; use Ponytail for dependency and complexity review, not for removing necessary safeguards.
- Motion: Lazarus Scroll Director / Reference Engineering determine justified mechanism budget; Motion Design and Figma provide techniques, not mandatory floating nav, bento, pill buttons, GSAP or glass.
- Debug: Engineering Suite Debug; browser runtime diagnostics when available; avoid changing styles to mask root causes.
- Review: anti-generic audit, relevant regression suite and verification-before-completion; independent review when available, disclose if not.
- Integration: GitHub for source and commits, Supabase only for required data/auth, Vercel only for authorized deployment. Coder/Mobile App Builder are optional external brief handoffs, not the default for existing GitHub projects.
## Ordered execution
1. **Inspect:** retrieve actual repository, current branch/head SHA, relevant instructions, source, tests, open issue if named, live site if accessible. Separate observed facts from assumptions. Record current identity and what must not change.
2. **Plan:** at client repo root initialize `execution-plan.json` (do not overwrite existing records; archive or explicitly update for a new task). Pin OS and base SHAs, task surfaces, exact files or directory prefixes, acceptance, preserved behavior, direction and skills, authorized delivery mode. For new design, map the chosen client-specific concept in `design-contract.json` to its official family in `visual.conceptMap` (one entry is sufficient); selected IDs must agree. Never require seven alternatives. Complete existing design gate first. Run execution gate plan before implementation. For legacy targeted work, do not manufacture historical design evidence.
3. **Implement:** reproduce failures before fixing behavior; red-green-refactor where feasible. Reuse existing primitives, native CSS/SVG/Canvas and platform features before dependencies. Add only justified libraries; validate inputs, isolate secrets/server credentials, preserve security and data integrity. For motion, one state source, bounded work, pause offscreen, stable mobile geometry, touch/keyboard, reduced-motion and static fallbacks. No ornamental motion, simulated loading, invented client claims or duplicated state.
4. **Review:** inspect actual first substantial section before expanding new UI. Test the affected flow plus neighboring regressions, run actual repo commands; record exact commands/results and screenshots under `qa/`. For full designs apply all existing six-width, short-height, typography and mobile section gates. For scoped UI changes at minimum inspect 320/390/1440 and short viewport, focus, touch, reduced motion if relevant, layout overflow and core actions. Audit zero-noise, hierarchy, identity-swap, contrast and real copy. For backend inspect authorization, validation, negative paths, persistence and migration/rollback safety.
5. **Publish source:** review diff against pinned base, no unrelated changes. Use an atomic non-forced commit; when direct main is authorized, confirm current head/lease and do not overwrite concurrent changes. When local verification is impossible, a user-authorized source commit may be made, but record it as unverified, observe CI if available, and never call it release-ready. A source commit is not a deployment. Capture evidence at the exact reviewed implementation SHA.
6. **Release:** use execution gate release and relevant existing design, reference-engineering and scroll gates; all required checks pass before claiming ready. Attach evidence/report-only commit if necessary. Verify production route and critical user journey after authorized deployment; report source commit, CI status, tests, actual visual checks, limitations, decisions and rollback reference. No claims based solely on a green validator or a guessed screenshot.
## Commands (Node 22+, no new dependencies)
```sh
node scripts/execution-gate.mjs catalog
node scripts/execution-gate.mjs init /client/execution-plan.json
node scripts/execution-gate.mjs check /client/execution-plan.json --stage plan
node scripts/execution-gate.mjs check /client/execution-plan.json --stage release
node --test tests/execution-contract.test.mjs
```
The record is rooted at the target repository root. Release compares the reviewed commit to the declared baseline, enforces scope, rejects source drift, checks evidence files and delegates full-design validation to the existing design gate. Include all intended changed files (including design documents) in scope; QA record and linked evidence are exempt from post-review source drift only, and must not be runtime inputs. Commit/source validation does not verify authorization text, subjective taste, screenshot authenticity or production behavior. A failed or untested required check blocks a release claim. Record untested optional conditions in limitations. If no terminal or runtime is available, perform the manual steps honestly and state which gates could not run.
