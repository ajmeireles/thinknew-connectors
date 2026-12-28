# OpenHands connector 0.3.0 candidate

Read-only multi-instance Cloud routing reconstructed from the supplied v3 export, not an exact v4 recovery. Configure MCP_AUTH_TOKEN and INSTANCES_JSON privately. Synthetic example:

```json
[{"id":"cloud-a","type":"cloud","key_binding":"OPENHANDS_KEY_A","repository":"example/project","branch":"main","validation_conversation_id":"00000000000000000000000000000001"},{"id":"cloud-b","type":"cloud","key_binding":"OPENHANDS_KEY_B","repository":"example/other","branch":"main","validation_conversation_id":"00000000000000000000000000000002"}]
```

Set each key binding as a separate runtime secret. Every operational tool requires instance_id. One repository/branch per entry; multiple entries may reference the same Cloud account. One shared authenticated principal can access all entries; per-client ACLs are not implemented. Local and remote Agent Server adapters, standard MCP compatibility, live API validation, v4 parity and deployment remain unqualified. Start task remains disabled. No database required. Run node --test test.mjs. Not for production.
