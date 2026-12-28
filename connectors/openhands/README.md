# OpenHands connector 0.3.0 candidate

Read-only multi-instance Cloud routing reconstructed candidate with unverified v3 provenance, not an exact v4 recovery. Configure CLIENTS_JSON, individual MCP_CLIENT_TOKEN_* secrets and INSTANCES_JSON privately. Synthetic example:

```json
[{"id":"cloud-a","type":"cloud","key_binding":"OPENHANDS_KEY_A","repository":"example/project","branch":"main","validation_conversation_id":"00000000000000000000000000000001"},{"id":"cloud-b","type":"cloud","key_binding":"OPENHANDS_KEY_B","repository":"example/other","branch":"main","validation_conversation_id":"00000000000000000000000000000002"}]
```

Set each key binding as a separate runtime secret. Every operational tool requires instance_id. One repository/branch per entry; multiple entries may reference the same Cloud account. Each client has an independent runtime token and explicit per-instance operation grants. Legacy shared-token-only configuration fails closed. Example CLIENTS_JSON (synthetic): `[{"token_binding":"MCP_CLIENT_TOKEN_A","grants":[{"instance_id":"cloud-a","operations":["get_task_status"]}]}]`. No grant permits task execution. This is a static-token PoC, not MCP OAuth conformance. Local and remote Agent Server adapters, standard MCP compatibility, live API validation, v4 parity and deployment remain unqualified. Start task remains disabled. No database required. Run node --test test.mjs. Not for production.

`get_task_events` requires explicit grant; Cloud only, limit 1–50, opaque page_id, selected metadata. Raw action/observation payloads omitted. Live compatibility not yet qualified.

Result scanning: maximum five pages of 50 events; candidate finish action.message extraction is a synthetic schema assumption, not live qualified. Agent output is not proof of success.
