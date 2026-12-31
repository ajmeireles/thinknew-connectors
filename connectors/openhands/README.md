# OpenHands connector 0.3.0 candidate

Multi-instance Cloud and Agent Server routing reconstructed candidate with unverified v3 provenance, not an exact v4 recovery. Configure CLIENTS_JSON, individual MCP_CLIENT_TOKEN_* secrets and INSTANCES_JSON privately. Synthetic example:

```json
[{"id":"cloud-a","type":"cloud","key_binding":"OPENHANDS_KEY_A","repository":"example/project","branch":"main","validation_conversation_id":"00000000000000000000000000000001"},{"id":"cloud-b","type":"cloud","key_binding":"OPENHANDS_KEY_B","repository":"example/other","branch":"main","validation_conversation_id":"00000000000000000000000000000002"}]
```

Set each key binding as a separate runtime secret. Every operational tool requires instance_id. One repository/branch per entry; multiple entries may reference the same Cloud account. Each client has an independent runtime token and explicit per-instance operation grants. Legacy shared-token-only configuration fails closed. Example CLIENTS_JSON (synthetic): `[{"token_binding":"MCP_CLIENT_TOKEN_A","grants":[{"instance_id":"cloud-a","operations":["get_task_status"]}]}]`. Task execution is disabled by default; see the guarded runtime candidate below. This is a static-token PoC, not MCP OAuth conformance. Live Agent Server integration, MCP OAuth, live API validation, v4 parity and deployment remain unqualified. Start task remains disabled. Read-only operations need no database. Not for production.

`get_task_events` requires explicit grant; limit 1–50, opaque page_id, selected metadata. Raw action/observation payloads omitted. Live compatibility not yet qualified.

Result scanning: maximum five pages of 50 events; candidate finish action.message extraction is a synthetic schema assumption, not live qualified. Agent output is not proof of success.

## Current runtime and MCP candidate

Both handlers require the exact protected configuration `MCP_PUBLIC_ORIGIN` (scheme and host, no trailing slash). The SDK adapter is `dist/server/sdk.js`; the legacy endpoint is retained for comparison, not full protocol compliance. Use `npm ci --ignore-scripts --no-audit --no-fund` and `npm test`. The client and server SDKs are locked to 2.6.0; static bearer authentication is not OAuth.

Agent Server v1.73.1 local/remote entries use a separate `OPENHANDS_SESSION_KEY_*` secret namespace and an explicit allowlist of existing conversation IDs. A Cloud token is not a session key. Local HTTP is loopback-only; remote requires HTTPS. Native runtime result uses `GET /api/conversations/{id}/agent_final_response`, which may return either the last finish or the last agent text; no success or terminal-state inference. Cloud retains the bounded scanner.

## Existing-conversation continuation (candidate; disabled)

`continue_task` is implemented only for an explicitly configured Agent Server runtime, not OpenHands Cloud. It is not enabled or deployed. `start_task` is always disabled. No model switch, sandbox resume, new conversation, automatic resend or automatic /run is performed.

To qualify later in an authorized private environment, a trusted operator must configure `CONTINUATION_ENABLED=true`, grant the operation per client and instance, set the runtime entry's `approved_model` and finite positive `max_budget_usd`, and provision an atomic durable SQL binding `APPROVAL_DB` supporting the migration in `migrations/0001_continuation_approvals.sql` (D1-style prepared statement API). Do not deploy or provision actual rows from public CI. A model or budget approval is not proof of free inference; verify actual provider billing separately.

The operator, outside MCP, creates one expiring approval row for the exact principal binding, runtime instance/origin/key binding, existing conversation UUID, current leaf event UUID, SHA-256 of exact UTF-8 prompt, model and maximum budget. Store all UUIDs lowercase without hyphens; timestamps are Unix milliseconds. The caller supplies only `instance_id`, `conversation_id`, `approval_id`, and `task`. No tool creates approvals. SQL checks expiry against the database statement clock and records consumption with that same clock, atomically before a single POST. Operator-issued timestamps must use a reliable UTC Unix-millisecond time source. The unique runtime/conversation/leaf constraint prevents issuance of multiple approvals for the same revision; manual reconciliation is required after uncertain outcomes. Only idle/finished, non-archived, available runtime with matching native model and budget is eligible. A 409 means not saved; 429 means saved but not run; timeout/other errors require read-only inspection. Never resend automatically.

Residual limits: SQLite tests exercise the real SQL with a D1-shaped interface, not deployed D1. Upstream preflight and POST are not one transaction; outside writers may change runtime state between them. Do not enable until exclusive write ownership or upstream conditional submission and live runtime/billing authorization are qualified. Runtime project/working-copy attestation and Cloud continuation remain unqualified. No deployment approval is implied.
