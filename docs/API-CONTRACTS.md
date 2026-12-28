# API contract qualification (2026-12-28)

Sources inspected: [MCP 2026-07-28 changes](https://modelcontextprotocol.io/specification/2026-07-28/changelog), [tools](https://modelcontextprotocol.io/specification/2026-07-28/server/tools), [authorization](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization), [OpenHands Cloud guide](https://github.com/OpenHands/docs/blob/main/openhands/usage/cloud/cloud-api.mdx), [official OpenHands API skill](https://github.com/OpenHands/extensions/blob/main/skills/openhands-api/SKILL.md). OpenHands sources are rolling main, not a pinned deployed version; DOCUMENTED only unless separately evidenced.

## Cloud versus Agent Server

Cloud uses Bearer credentials; Agent Server uses X-Session-API-Key and a separate runtime origin. Never forward a Cloud token to runtime or return session keys to clients. Runtime URL discovery fields vary by version; validate origin and exact schema before implementing. Local/remote workspace authorization cannot assume Cloud selected_repository fields.

| Cloud method/path (prefix /api/v1) | Qualification |
|---|---|
| GET /users/me | DOCUMENTED |
| GET /app-conversations?ids=... | DOCUMENTED; candidate MOCK_PASS; existing v4 live read |
| GET /app-conversations/start-tasks?ids=... | DOCUMENTED; startup ID differs from conversation ID |
| GET /app-conversations/search, /count | DOCUMENTED; listing must filter scope before output |
| GET /conversation/{id}/events/search, /count | DOCUMENTED; existing v4 event read evidenced |
| GET /sandboxes/search | DOCUMENTED |
| POST /sandboxes/{id}/pause or /resume | DOCUMENTED; NOT TESTED; state change requires approval |
| GET /app-conversations/{id}/download | DOCUMENTED; sensitive trajectory; not exposed |
| POST /app-conversations | DOCUMENTED; disabled in candidate |

Agent Server documented paths: GET /api/conversations/{id}, GET /api/conversations/{id}/events/search and /count. Bash and file transfer endpoints exist but are out of scope. Continuation submission contract still requires version-specific verification. Event kinds include ActionEvent, ObservationEvent, MessageEvent and ConversationStateUpdateEvent. Correlate actions/observations by action_id/tool_call_id, not chronological guesses. Event IDs are UUIDs; do not infer count from them. Cloud pagination returns next_page_id; exact event request cursor schema and finish payload need version-matched verification before implementing. Startup status READY is not agent execution finished.

## MCP gaps

2026-07-28 removes initialize handshake and protocol sessions; discovery mandatory server-side. Per-request metadata, version negotiation, HTTP Mcp-Method/Mcp-Name and resultType envelopes must be qualified. Current candidate is a partial custom JSON-RPC endpoint, not compliant. Tool lists should reflect authorization. HTTP OAuth interoperability requires protected resource metadata and an appropriate authorization server. Prefer official SDK evaluation over hand-writing protocol; static per-client secrets remain PoC only. No database needed solely for MCP sessions.

## Next acceptance gates

1. Inspect version-matched event schemas, cursor fields and finish payload; implement bounded selected event metadata and final report recovery with synthetic regression tests. No runtime credentials in outputs.
2. Evaluate official MCP SDK and transport compatibility with intended hosting, including authorization and older clients; test using actual SDK client.
3. Qualify runtime origin and session auth, then local/remote adapters. Keep execution disabled until separate authorization and live qualification.

Provenance correction: the published candidate was authored as a reconstruction; direct verification of original v3 archive provenance and claimed local Node 22 tests is unavailable. Do not treat those claims as verified. CI evidence at e77ba8d is directly observed. Exact v4 recovery remains blocked.

## Agent Server v1.73.1 native result and continuation

Pinned source: [conversation router](https://github.com/OpenHands/software-agent-sdk/blob/v1.73.1/openhands-agent-server/openhands/agent_server/conversation_router.py), [event router](https://github.com/OpenHands/software-agent-sdk/blob/v1.73.1/openhands-agent-server/openhands/agent_server/event_router.py), [models](https://github.com/OpenHands/software-agent-sdk/blob/v1.73.1/openhands-agent-server/openhands/agent_server/models.py), [execution state](https://github.com/OpenHands/software-agent-sdk/blob/v1.73.1/openhands-sdk/openhands/sdk/conversation/state.py).
GET /api/conversations/{id}/agent_final_response returns response text (last finish or last agent message, possibly empty). POST /api/conversations/{id}/events accepts role user, text content, run true; Success has success true. HTTP 409 means not saved, 429 means already saved but not run. No automatic retry. Candidate uses an atomic, expiring, single-use operator approval, bound to runtime leaf, prompt hash, model and principal. Cloud path not extrapolated. External concurrency, hosted binding and actual billing remain unqualified; execution disabled by default. See connector README.
