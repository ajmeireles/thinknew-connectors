# Status

## Current baseline (2026-12-28)

Main is documentation/engineering baseline `a831a269cd234020e5dc84b3810a39a92261df2e`; the OpenHands 0.3.0 **candidate** is in `feat/openhands-multi-instance` (Draft [PR #2](https://github.com/ajmeireles/thinknew-connectors/pull/2)). It is a reconstructed candidate; original v3 archive provenance is unverified and exact private v4 source was not recovered. No deployment, merge or real OpenHands conversations have been performed from this repository. `start_task` remains disabled.

The current candidate supports scoped Cloud and Agent Server status, events and result reads, official MCP SDK transport, and an opt-in guarded Agent Server continuation implementation. It is not deployed. Native Cloud continuation, production OAuth, live integration, runtime project attestation and actual billing remain NOT TESTED. `start_task` remains disabled. Operational credentials must remain outside Git. See the latest checkpoint below; historical sections record earlier observations, not current test totals.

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

## Current checkpoint — runtime continuation and MCP interoperability (2026-12-28)

Base revision 2299d514ed1b46f688bc1ae163893f3a5905bcd2: prior CI [run 52203123352](https://github.com/ajmeireles/thinknew-connectors/actions/runs/52203123352), job 161429307794, 38 connector mock + 7 SDK handler + 3 bootstrap tests, recorded from direct logs.

This increment implements native Agent Server final response, separate Cloud/runtime credential bindings, exact configured origin checks, no-store responses, reproducible SDK dependency lockfile, both official SDK client protocol modes, and guarded existing runtime continuation with one-use SQL approval. Acceptance: no upstream write without exact durable approval; no resubmission after 409/429/timeout; deny wrong client, scope, model, revision, budget and unavailable ledger; no creation/resume. Local Node 24.24.0: frozen offline install PASS, 87 Node tests PASS (upstream simulated; real SQLite SQL and official SDK round trips); 3 Python bootstrap PASS; diff whitespace PASS. CI pending at publication. Neither agent execution nor actual provider authentication was tested in this increment. No paid services, new conversations, merge or deployment.

Next permitted work: inspect CI logs on this revision and independently assess activation prerequisites, especially upstream conditional submission/exclusive ownership and Cloud continuation contract. Read-only operations need no database. Do not enable continuation until live prerequisites have separate approval and are qualified. Issue #1 remains open for v4 parity. See connector README and API-CONTRACTS.

## Verified hosted CI — 2026-12-28

[Run 52204199453](https://github.com/ajmeireles/thinknew-connectors/actions/runs/52204199453), job 161432788018, exact functional revision `b1d5c30c3428fa184440de568a071c8a431473cd`: direct logs inspected; Node 24.24.0, Python 3.14.4, 76 connector/continuation tests (mock upstream, actual SQLite), 11 SDK tests (actual SDK client/handler, in-process HTTP), 3 Python bootstrap tests; **90/90, zero failures**. Frozen npm ci installed 15 packages. No live OpenHands credentials, tasks, new conversations or deployments. Hosted SQL binding, cloud continuation, operational safety and billing remain unqualified. Next: review PR #2 and independently qualify activation prerequisites without starting a live task.

## Latest checkpoint — Phase 2 engineering continuity (2026-12-28)

Recovered scope from GitHub at `b91f65079d73658390a83ca79066765d5744a5bd`, existing Draft [PR #2](https://github.com/ajmeireles/thinknew-connectors/pull/2). Reviewed the version-matched Agent Server v1.73.1 event, conversation, request and state contracts independently. Found a stale application timestamp in the approval expiry predicate: captured before asynchronous prompt hashing and database execution. Minimal correction: evaluate expiration and record consumption using the SQL statement clock (UTC Unix milliseconds). An expired row must not be consumed or permit POST; a valid row still permits at most one submission. No new dependency or migration.

Functional revision `22efaf776384976130e7b175c3362fe70757db5f`: [push run 52205182931](https://github.com/ajmeireles/thinknew-connectors/actions/runs/52205182931), job 161435923146, directly inspected logs, **92/92 PASS** (78 connector/continuation, 11 SDK, 3 bootstrap). Both new regression cases passed. Upstream calls remain MOCK_PASS, actual SQLite statement and SDK in-process transport PASS for their scoped tests. See [Validation](VALIDATION.md) for precise evidence and boundaries.

Next permitted task: add synthetic negative regression coverage for malformed/unsuccessful 2xx submission responses and verify consumed approval/no resend; independently review whether a version-matched upstream conditional append or enforceable exclusive write ownership exists. No live task, credential change, deployment, merge or paid service authorized. Do not enable continuation: post-preflight runtime mutations, real D1 binding, runtime working-copy attestation, live authentication and provider billing remain NOT TESTED. Issue #1 remains open for v4 recovery/parity.

## Latest checkpoint — Phase 3 malformed 2xx no-resend regression (2026-12-28)

GitHub-only recovery from checkpoint `153251756a62466a66b2ed200d03cd70357e4cab`; original Draft [PR #2](https://github.com/ajmeireles/thinknew-connectors/pull/2) and development branch preserved. Read AGENTS, CONTRIBUTING, SECURITY, API-CONTRACTS, current implementation and tests. The pinned upstream [Agent Server v1.73.1 event router](https://github.com/OpenHands/software-agent-sdk/blob/v1.73.1/openhands-agent-server/openhands/agent_server/event_router.py) accepts a message and returns Success; successful HTTP response alone is not evidence that the connector parsed a valid success payload or that execution finished. The request contract has no conditional expected-leaf field, and single-use local approval does not prevent unrelated upstream writers.

Smallest justified increment: five synthetic negative tests in `continuation.test.mjs` cover 200 malformed JSON, 204 empty body, 200 false success, 200 missing success and 200 string-typed success. Every test asserts the specific error, durable approval consumption, second call denied and exactly one upstream POST. No production code change, dependency, migration, configuration, activation or conversation creation. Functional revision [`460f96e7df9bd153ae5238d01b59bc814f949342`](https://github.com/ajmeireles/thinknew-connectors/commit/460f96e7df9bd153ae5238d01b59bc814f949342). [Push CI 52206066643](https://github.com/ajmeireles/thinknew-connectors/actions/runs/52206066643), job 161438767342: direct job logs confirm exact checkout SHA, 83/83 connector/continuation Node tests, 11/11 SDK Node tests, 3/3 Python tests, **97/97 PASS** on GitHub ubuntu-latest; zero failures. Mock upstream only; actual SQLite and official SDK in-process tests remain scoped as described in VALIDATION. CI checkout has existing Node 20 deprecation warning.

**Next permitted task:** investigate version-matched upstream conditional append/exclusive ownership and a fail-closed runtime write barrier; design negative race/concurrent-writer evidence without real tasks. No documented conditional leaf field in pinned send-message request; until robust exclusive control and live attestation/billing/D1 gates pass, do not enable continuation. Keep Draft; `main` unchanged, Issue #1 open for exact v4 parity. No deployment, merge, credentials, operational execution, OpenHands conversations or paid services authorized.


## Latest checkpoint — Phase 4 concurrency qualification (2026-12-28)

Reviewed pinned Agent Server v1.73.1 [event router](https://github.com/OpenHands/software-agent-sdk/blob/v1.73.1/openhands-agent-server/openhands/agent_server/event_router.py), [event service](https://github.com/OpenHands/software-agent-sdk/blob/v1.73.1/openhands-agent-server/openhands/agent_server/event_service.py) and [message request](https://github.com/OpenHands/software-agent-sdk/blob/v1.73.1/openhands-sdk/openhands/sdk/conversation/message_request.py). Native gateway lock serializes gateway turns but does not bind direct message submission to an expected leaf. Existing SQL uniqueness on origin/conversation/leaf and concurrent same-approval test are reused. Added one regression for noncanonical stored conversation and leaf IDs: denied, approval unused, zero POST. No production code or migration change.

Functional revision [81223e9](https://github.com/ajmeireles/thinknew-connectors/commit/81223e9dc9813b25d069ccbdfe4fd42b5d624e1f), [push run 52207234715](https://github.com/ajmeireles/thinknew-connectors/actions/runs/52207234715), job 161442460567: direct logs confirm exact checkout, 84 connector/continuation, 11 SDK, 3 bootstrap tests, 98/98 PASS. Synthetic upstream, actual SQLite and in-process SDK only. External writers, origin aliases, separate ledgers and post-preflight mutations are not prevented by the demonstrated local guard. Exclusive runtime ownership and live D1/authentication/billing remain NOT TESTED. Phase 4 remains open pending further qualification; next permitted task: synthetic external mutation race characterization and review of enforceable ownership options. Keep Draft and continuation disabled. No merge, deployment, live credentials, new conversations or paid services.

### Phase 4 — external mutation characterization

Functional commit 4b72269e24a3fda09192fbe0ef6f87e806e4a6a3; [CI 52207517459](https://github.com/ajmeireles/thinknew-connectors/actions/runs/52207517459), job 161443364041: logs confirm 85 connector/continuation, 11 SDK and 3 bootstrap tests, 99/99 PASS. Previous checkpoint CI 52207421881 succeeded. The new synthetic characterization deliberately accepts a mocked POST after a simulated external leaf mutation; this demonstrates the connector does not enforce an expected-leaf precondition, not that a real upstream race was reproduced or fixed. No production changes. Keep continuation disabled; external ownership remains unqualified. Next permitted task: assess enforceable exclusive ownership and fail-closed deployment gate; no live execution, deployment or merge.

### Phase 4 — architectural disposition

Decision: retain the existing local approval ledger and keep operational continuation disabled. The pinned direct message contract has no expected-leaf precondition; the native gateway lock is not an exclusive ownership guarantee across clients. A connector-side mutex or additional read cannot close the external-writer race. Dedicated runtime ownership with enforced ingress and a single authoritative ledger is a candidate, NOT TESTED; it requires separate qualification of all write paths, aliases, replicas and credential holders. Upstream atomic conditional append is another candidate, not demonstrated in the reviewed version. Do not introduce either infrastructure or speculative production code in this increment. Engineering characterization is complete within the synthetic scope; operational safety gate remains BLOCKED. Phase 4 closure is conditional on final documentation/PR synchronization and CI verification, not authorization to enable continuation. Next permitted task after closure: design an independently reviewable ownership qualification plan without live credentials or paid infrastructure.

## Phase 5A — ownership qualification design (2026-12-28)

Phase 4 engineering closure: final CI 52207755414, job 161444128349, 99/99 PASS; Draft PR #2 closure recorded. Operational gate BLOCKED. Reviewed pinned v1.73.1 [auth](https://github.com/OpenHands/software-agent-sdk/blob/v1.73.1/openhands-agent-server/openhands/agent_server/auth.py), [dependencies](https://github.com/OpenHands/software-agent-sdk/blob/v1.73.1/openhands-agent-server/openhands/agent_server/dependencies.py), [config](https://github.com/OpenHands/software-agent-sdk/blob/v1.73.1/openhands-agent-server/openhands/agent_server/config.py), [conversation router](https://github.com/OpenHands/software-agent-sdk/blob/v1.73.1/openhands-agent-server/openhands/agent_server/conversation_router.py) and event router. Generic API authentication accepts configured session keys/hashes or JWT with api scope; internal credential is accepted where session keys are accepted; absent configured credentials may yield anonymous principal. Config supports multiple keys and public signing keys. Generic auth is not proof of per-conversation or per-operation authorization. Conversation lifecycle, goals, configuration and event interactions require write-path classification; WebSocket, internal and workspace paths remain unqualified.

Candidate minimum: existing connector authorization and single ledger, dedicated runtime with enforced ingress and controlled credential holders. NOT TESTED. A single key alone is insufficient; require negative evidence for direct API access, alternate credentials, anonymous mode, internal writers, aliases and multiple ledgers, and state changes between preflight and append. Do not claim a network boundary controls internal writers. No new auth implementation, infrastructure, credentials or live tests authorized. Next: classify alternative write paths and define falsifiable acceptance criteria before any implementation decision.

### Phase 5A — qualification plan and decision gate

Checkpoint CI [52208181466](https://github.com/ajmeireles/thinknew-connectors/actions/runs/52208181466) SUCCESS. Static review of pinned event and conversation routers identifies direct/gateway messages, confirmation, reaction and ask-user response; run and goal-loop controls; lifecycle/reprovision; model, policy, plugin, MCP and secret configuration; ask-agent, condensation, fork, child and navigation operations. Treat these as potentially state-affecting until individually classified; this is not proof each changes the event leaf. WebSocket, workspace, internal agent/tool, background and administrative paths remain inventory gaps.

Qualification acceptance matrix (all NOT TESTED):

| ID | Negative scenario | Required evidence |
| --- | --- | --- |
| OQ01 | Missing, invalid or alternate credentials; anonymous config | Deployment gate refuses unsafe config; unauthorized ingress cannot mutate state |
| OQ02 | Direct API, alternate host/alias, UI, WebSocket and workspace bypass | Complete route/transport inventory and negative access tests; no unauthorized mutation |
| OQ03 | Concurrent requests through replicas or separate ledgers | One authoritative ledger and canonical runtime identity; at most one accepted append for approved revision |
| OQ04 | Background/internal agent or tool changes after preflight | Demonstrate atomic expected-revision append or enforceable quiescence across every writer; otherwise BLOCKED |
| OQ05 | Restart, reprovision, credential or configuration drift | Fail closed until ownership and runtime identity are re-attested |
| OQ06 | Timeout or ambiguous response | No automatic resend; existing regression evidence reused, deployment behavior separately qualified |

Execution order: independent review of inventory and criteria; choose existing isolation mechanism only if it can satisfy OQ01–OQ05; synthetic negative tests first; separate authorization for any real runtime or credential qualification. Preserve OQ06 regression coverage. Network isolation alone cannot establish OQ04. If no enforceable mechanism is demonstrated, stop rather than add speculative code. No operational activation, deployment, merge, paid service or new conversation authorized. Phase 5A design deliverable recorded; closure pending CI and PR synchronization. Phase 5B implementation requires decision after review.

## Cross-project continuity checkpoint — 2026-12-30

Phase 5A design closure: [CI 52208260716](https://github.com/ajmeireles/thinknew-connectors/actions/runs/52208260716) SUCCESS on qualified revision `90d9703f55212d4b3da969a753cf4bfdf6e24cc1`; Phase 4 characterization remains 99/99 PASS. Draft PR #2 requests independent Copilot review; current review list and discussion do not establish an audit result. OQ01–OQ06 remain NOT TESTED operationally; OQ04 remains decisive BLOCKED. No code change or requalification justified by this documentary checkpoint. Engineering lesson: supported pinned contracts, negative cases and a local approval ledger improve evidence, but an extra read or local mutex cannot establish exclusive upstream ownership. Preserve the negative result instead of speculative workarounds.

The CMS hosted single-tenant DEV functional baseline and logical empty-media backup/operator-reported recovery have been accepted within their defined scopes; see [CMS Draft PR #6](https://github.com/ajmeireles/thinknew-cms/pull/6) and [Infrastructure Draft PR #6](https://github.com/ajmeireles/thinknew-infrastructure/pull/6). Their next synthetic multi-tenant milestone is independent of operational connector activation. Do not copy CMS or infrastructure evidence here; consume those canonical records, and open a connector-specific requirement only when a concrete integration needs it. Follow the shared infrastructure resource governance (PO-selected model, free quotas, no repeated unnecessary CI, no new conversations or costs without scope). No merge, live credential usage, deployment, new OpenHands conversation or operational activation. Next permitted task: assess independent review when available and decide Phase 5B feasibility with the PO; otherwise keep the gate blocked.
