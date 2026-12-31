# Operational read-only qualification — 2026-12-28

Existing private v4 connector (not candidate 0.3.0): direct MCP calls observed authenticated Cloud connection PASS; existing authorized CMS conversation status RUNNING/finished PASS; existing Infrastructure conversation rejected as outside approved repository PASS; runtime event page of two selected events PASS; subsequent runtime page using returned cursor PASS. No new conversation, continuation, deployment, credential change or inference initiated. Operational IDs omitted. These results do not qualify candidate code.

Candidate CI: previously verified 14/14 mocked tests and 3/3 bootstrap checks at 526eaa69. Live candidate remains NOT TESTED.

MCP authorization reference: https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization . HTTP authorization should follow the specification; resource-bound tokens, validation on every request and OAuth discovery are required for conforming OAuth implementation. Shared static bearer is not evidence of full MCP authorization compatibility. Next implement scoped principal authorization with negative tests, then qualify actual MCP transport and OpenHands API contracts. No live execution until separately approved.
