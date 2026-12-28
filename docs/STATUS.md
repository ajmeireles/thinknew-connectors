# Status

## Current baseline (2026-12-28)

Main is documentation/engineering baseline `a831a269cd234020e5dc84b3810a39a92261df2e`; the OpenHands 0.3.0 **candidate** is in `feat/openhands-multi-instance` (Draft [PR #2](https://github.com/ajmeireles/thinknew-connectors/pull/2)). It is a reconstructed candidate; original v3 archive provenance is unverified and exact private v4 source was not recovered. No deployment, merge or real OpenHands conversations have been performed from this repository. `start_task` remains disabled.

The candidate includes a multi-instance OpenHands Cloud registry, independent runtime key bindings, repository/branch checks, read-only status/results and synthetic tests. Per-client static bearer authorization and per-instance operation grants are implemented in this increment; CI verified: 22/22 Node tests and 3/3 bootstrap tests. Legacy shared-token-only configuration fails closed. Full MCP OAuth and live authorization remain NOT TESTED. Official API contract compatibility, full MCP interoperability, v4 result/event parity, local/remote support, sandbox continuation and deployment remain **NOT TESTED**. CI tests are mocks, not production security evidence.

## Verified CI evidence

At candidate HEAD `526eaa69d2e7c50c7640b3486ef168b2a0bf0e15`, GitHub-hosted CI completed successfully:

- [Push run 52200433568](https://github.com/ajmeireles/thinknew-connectors/actions/runs/52200433568), job 161420732641: 3 Python bootstrap tests and 14 Node tests successful.
- [PR run 52200444138](https://github.com/ajmeireles/thinknew-connectors/actions/runs/52200444138), job 161420765652: full job logs inspected directly; Python 3.14.4, Node 24.24.0; 3/3 bootstrap PASS, 14/14 simulated connector tests MOCK_PASS, zero failures, run success. Checkout action warns of deprecated Node 20 target forced to Node 24.

The 14 tests establish only synthetic/mocked behavior. Live integrations, authentication strength and customer/project isolation are not verified.

## Independent read-only continuity exercise

A fresh Microsoft Copilot session received only the repository URL and a read-only audit prompt. Its report, supplied by the Product Owner on 2026-12-28, correctly identified the objective, modular design, security rules, `main` and candidate refs, Issue #1, Draft PR #2, CI runs and outstanding API/authentication/production gates. It explicitly distinguished CI status from full log inspection. See [evidence/continuity-copilot-2026-12-28.md](../evidence/continuity-copilot-2026-12-28.md). Classification: **REPORTED_PASS** (independent report supplied by owner, cross-checked against the repository and logs); cross-LLM read-only context recovery demonstrated, but a fresh autonomous coding cycle and persistent background execution are **NOT TESTED**.

## Next work (in dependency order)

1. Qualify PR #2: establish exact supported API and MCP contract requirements, define per-client/per-instance/per-project authorization and deny-by-default invariants, add negative regression cases, keep task execution disabled pending real authorization validation.
2. Recover and compare private v4 behavior only through an authorized protected source if available; user authorized reconstruction from v3 instead of blocking on the v4 archive. Track remaining parity gaps in Issue #1, do not claim identical v4 recovery.
3. Validate cold replay from a new independent coding session against GitHub only: identify the correct commit, active PR, scope, limitations and next permitted task; perform read-only checks first, then test development only with relevant authorization. Record actual outputs.
4. Qualify portability, local/remote instance contracts, sandbox continuation, authenticated live testing and free-tier suitability separately.

No merge, deployment, credential/resource changes, new OpenHands conversations or paid services without explicit authority.

## Operational read-only checks

[Operational evidence](../evidence/operational-readonly-2026-12-28.md): existing private v4 Cloud authentication, authorized status, repository rejection, runtime event reading and pagination directly observed PASS. Candidate live integration remains NOT TESTED. Next priority remains scoped authorization and API/MCP qualification.

## Scoped authorization increment

Acceptance: separate client secrets; deny unknown clients, instances and operations before upstream calls; filter instance listing; reject duplicate credentials; no caller-supplied grants; preserve repository/branch checks and disabled execution. Synthetic CI only. No deployment. Next qualify official MCP and OpenHands API contracts.

Verified [push run 52201764589](https://github.com/ajmeireles/thinknew-connectors/actions/runs/52201764589), job 161424965163, revision `e77ba8d8318023d5bf3960d98cf237cc81622a18`: Node 24.24.0, 22/22 tests, zero failures, 3/3 Python bootstrap. Direct logs inspected. MOCK_PASS for simulated upstream and authorization tests; real candidate remains NOT TESTED. Static tokens are not full MCP OAuth. No live credentials used.

## Contract qualification

[API contract matrix](API-CONTRACTS.md) records official documented interfaces, gaps and next acceptance gates. Next verify version-specific event schemas and implement bounded event reading and finish recovery; then qualify official MCP SDK transport. No live candidate qualification yet.

## Cloud event pagination increment

Implemented get_task_events with explicit operation grant, scope check, bounded page size, opaque cursor, selected metadata only, repeated cursor rejection. Six additional synthetic tests. CI pending. Source references: https://github.com/OpenHands/extensions/blob/main/skills/openhands-api/SKILL.md and https://github.com/OpenHands/OpenHands/issues/12616 . Rolling upstream references, not deployed version verification. Next: verify CI, qualify finish payload and result recovery, then SDK interoperability. Runtime adapter and live candidate NOT TESTED.

## Event CI and finish recovery candidate

Run [52202076776](https://github.com/ajmeireles/thinknew-connectors/actions/runs/52202076776), job 161425956654, revision 9190f7f: 28/28 Node tests, 3/3 Python tests, zero failures, direct logs verified. MOCK_PASS. Added bounded result scan and synthetic finish action extraction (action.message schema assumption; exact deployed schema NOT VERIFIED). Four new tests pending CI. No live candidate deployment. Next verify CI and actual finish schema, then SDK interoperability.

## Finish recovery CI and SDK selection

Direct logs verified for [run 52202237272](https://github.com/ajmeireles/thinknew-connectors/actions/runs/52202237272), job 161426469805, revision 4ef4ab7: 32/32 Node tests and 3/3 Python tests, zero failures. MOCK_PASS; deployed finish schema remains unverified.

Official SDK v2 documentation (https://github.com/modelcontextprotocol/typescript-sdk/blob/main/docs/migration/support-2026-07-28.md) describes createMcpHandler with modern and legacy stateless HTTP support. Source https://github.com/modelcontextprotocol/typescript-sdk/blob/main/packages/server/src/server/createMcpHandler.ts explicitly leaves token and Origin/Host validation to the application. Select SDK v2 for isolated interoperability experiment; pin a verified published release and lock dependencies before integrating. SDK integration NOT TESTED. Preserve existing ACLs and disabled execution. No deployment.

## SDK experiment

Pinned official server 2.6.0 (release tag verified). Separate experimental adapter sdk.js preserves ACL dispatch; foreign Origin rejected; SDK request body bound; legacy initialization/list tests added. Existing entry unchanged. CI installs exact direct dependency; transitive lockfile pending, not production reproducible yet. Modern client interoperability, host validation and OAuth remain unqualified. No deployment.

## SDK CI and hardening

Run [52202748452](https://github.com/ajmeireles/thinknew-connectors/actions/runs/52202748452), job 161428108243, revision 28a03b4: direct logs confirm 32/32 mock tests, 3/3 bootstrap, 4/4 real SDK HTTP handler tests; installed four npm packages. Added host consistency check, auto response mode and three additional SDK negative tests. CI pending. Host consistency is not a trusted deployment hostname allowlist. OAuth, modern client interoperability, lockfile and deployment remain pending.

## Agent Server read-only adapter

Run 52202846251 job 161428414694 at 277cc3d: 32/32 mock, 7/7 SDK, 3/3 bootstrap PASS, direct logs. Added local/remote read-only status and events using protected origin, session key and explicit conversation allowlist. Source v1.73.1 conversation_router.py and event_router.py. Four mock tests pending CI. Runtime project/branch attestation, authenticated live testing, result extraction and writes remain unqualified. Local HTTP restricted to loopback; remote HTTPS only. No deployment.

## Runtime result recovery

Run 52203028176 job 161428999208: successful; direct logs inspected. Shared bounded result scanner now used for Cloud and runtime, two additional synthetic tests. CI pending. No runtime writes or live candidate qualification. Next qualify continuation authorization and submission semantics; do not enable execution merely from caller assertion.
