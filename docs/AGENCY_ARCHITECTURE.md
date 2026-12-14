# Lazarus Agency Layer — operational roles, not a runtime

Owner-authorized 2026-12-14. The seven official catalogue IDs are unchanged; stylistic experiments and related art movements within a coherent selected direction are welcome. Use verified project identity and rationale, not aesthetic imitation. Existing scoped work preserves approved identity; changing the established direction or official catalogue requires separate authorization.

## Authority and routing
The owner scope, Constitution, SOP, existing validators and host permissions remain authoritative. Agency profiles define who owns work; skills define how; providers enable actions. The registry is a candidate roster, not an installer, agent runtime or permission grant. Do not load the whole roster. Use the existing requiredRoles() and actual active skills to select one specialist per role. Profiles can cover multiple roles; do not run a second builder, duplicate planning or duplicate QA. Review roles are read-only; no profile can expand actual provider permissions.

- Product: orchestration, planning and UX.
- Creative: art direction, interaction, typography, voice and narrative.
- Engineering: scoped implementation, architecture, data and authorized delivery.
- Quality: existing visual/mobile gates, evidence and release verification.

Single-agent mode is sequential role separation by one real worker, not independent review. Multi-agent mode is only for an actually exposed delegation mechanism with observed separate worker identities. No host subagent mechanism means single-agent, not invented agents. Independent verification requires a reviewer worker different from implementation; disclose self-review. Even a distinct worker ID is documentary, not proof of independence. Never claim parallel activity that did not run.

## Commands
```sh
node scripts/agency-router.mjs catalog
node scripts/agency-router.mjs suggest /client/execution-plan.json
node scripts/agency-router.mjs check /client/execution-plan.json
node scripts/execution-gate.mjs check /client/execution-plan.json --stage plan
```

Suggestions are candidates, not installations. Review the actual provider routes before assigning profiles. The existing execution gate requires agency v1 for current execution at plan, predeploy and release. Historical JSON remains readable; migrate deliberately for new work without inventing earlier workers or evidence. The original standalone execution and design validators retain their historical behavior.

See [handoff protocol](AGENT_HANDOFF_PROTOCOL.md) and [provenance](AGENT_PROVENANCE.md). No production deployment or claim of originality is granted by a green documentary validator.
