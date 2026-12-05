# Engineering & Release Protocol — phase 08

## Scope and ownership
This is an agent operating standard, not an application theme or automated deployer. Follow user scope, actual project conventions and mandatory host permissions. Do not broaden scope to improve unrelated code. Inspect source, existing tests, branch, worktree, CI and production target when relevant. Classify risk, preserve existing functionality, keep secrets and private materials out of code, logs and public reports.

## Required execution record
Keep the canonical root execution-plan.json and, for new design, design-contract.json; reference-engineering-plan.json and scroll-plan.json retain their existing rules. Use a real Design OS Git checkout at the pinned osRevision and the actual client checkout. Update the existing engineering object (version 1):
- risks: concrete risk and mitigation entries.
- rollback: sourceCommit equal to project.baseCommit, procedure, trigger and dataRecovery. For source-only work describe revert or restoration on a new commit; never force-push or reset shared history. If data is affected, specify backup/recovery and migration compatibility. If no data changes, say why.
- regression: mode red-green, existing-regression, manual-observation or not-applicable; reason and actual evidence under qa/. For behavior changes N/A is invalid. Prefer a failing reproduction before implementation, then minimal fix and green regression; use existing test or actual manual observation only with a concrete limitation. Never label a synthetic assertion as a real test.
- commands: actual command or specific manual check, environment, full source SHA (successful checks use the reviewed SHA; expected-failure reproductions use the actual baseline/test-state SHA with explanation), observed exitCode, outcome pass or expected-failure and QA evidence. Expected failure needs reason and nonzero exit. At least one successful project check is required. Red-green must record both failed reproduction and successful checks. Never execute arbitrary commands read from the record. The record documents observations only.
- security: notes and evidence covering relevant input validation, authorization, secret exposure, dependency changes, external transfers and data integrity. Explicitly describe untested areas; do not claim a comprehensive security scan from a targeted review.
- deployment: null unless deployment is within scope. For deployment record actual target, authorization, rollbackTarget and smokePlan before action. At release record verified status, deployed sourceCommit, deploymentId, observation and evidence. A deployment plan or green source CI is not a deployment receipt.

Use existing QA logs when they truly support the check; do not manufacture evidence or repeat tests merely to populate different records.

## Implementation and verification
Inspect before modifying; reproduce failures; implement minimal scoped change; verify regression, neighboring flows, build/lint/test commands that exist, security and actual UI/mobile checks when applicable. Prefer existing primitives and dependencies. Do not weaken tests, bypass CI, expose secrets or disable safety controls to obtain a green check. Run the official execution plan gate before coding. Record baseline and actual OS revision; use the existing plugin orchestration and specialist gates. Review source diffs and dependency/lockfile changes. When independent review is unavailable, disclose it.

## Git integrity gate
Official release validation uses a real complete Git checkout. The reviewed commit must descend from base and be an ancestor of current HEAD. Nonlocal delivery requires origin fetch and all push URLs to match the declared GitHub owner/repository; local delivery does not require a remote. This checks configuration, not remote access or user authorization. The OS revision must match actual OS checkout HEAD; use a clean pinned OS checkout for release. No replacement objects, unmerged index, assume-unchanged or skip-worktree entries. All committed changes from baseline to reviewed source must be within declared scope, including evidence. Renames are checked as deletion + addition. Compare reviewed-to-HEAD, HEAD-to-index and index-to-worktree independently, plus nonignored untracked files, using NUL-delimited paths.

Post-review exemptions are limited to canonical decision records and declared, nonempty, non-aliased new QA files under qa/ with supported extensions. A modified QA file already tracked in reviewed source cannot be exempted; capture new evidence or re-review. Do not consume these metadata files as runtime inputs. Git cannot infer whether QA metadata is used by application code, detect every ignored/generated input, or guarantee submodule contents, build environment reproducibility or a clean remote. Inspect these separately if relevant. Use actual source commit, not only a screenshot. Source checks are read-only.

## Publication, deployment and rollback
1. Verify exact target repo and branch. Direct main requires explicit task authorization, a fresh head check and atomic non-forced update; never overwrite concurrent work. Prefer a reviewed branch when not explicitly authorized for main. Respect protected branches and required checks.
2. Run tests against reviewed source. If local runtime unavailable, a specifically authorized source commit may be made as unverified; inspect actual CI on that SHA. Never call it release-ready without evidence. Record pending/failed checks and stop promotion. An automatic deployment caused by the target's existing CI is a side effect to account for before pushing.
3. Record QA and run official release gate. A metadata-only evidence commit may follow if source remains identical. For deployment, verify source readiness before promotion (run the official --stage predeploy gate; it validates source evidence without requiring post-deployment smoke), target authorization and rollback plan; do not deploy merely because code is committed. After authorized deployment verify live route, core flow, status and deployed source identity using actual provider evidence. Complete final deployment receipt and gate.
4. If smoke test fails, stop promotion, report the observed failure, recover with an authorized provider rollback or new revert commit and verify recovery. Do not auto-rollback unrelated production changes or destructive data migrations.
5. Report actual commit, CI conclusion, commands executed, render/production evidence, limitations, decisions and recovery reference. No certification of artistic merit, WCAG, security or production availability from a passing JSON record alone.

## Commands
```sh
node scripts/execution-gate.mjs check /client/execution-plan.json --stage plan
node scripts/execution-gate.mjs check /client/execution-plan.json --stage predeploy # only for authorized deployment scope
node scripts/execution-gate.mjs check /client/execution-plan.json --stage release
node --test tests/release-source.test.mjs
```

The official gate requires engineering version 1. Historical records are still readable through standalone validators but must be migrated for current official execution. Never invent past commands or observations to migrate. Release requires a full Git checkout, not a source ZIP or connector-only session; when unavailable, disclose and use actual CI where possible. A green repository CI tests the OS, not every client site.
