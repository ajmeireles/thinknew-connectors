# Architecture

One repository, independent connector modules. OpenHands first. Extract shared code only when justified. Separate public source from private runtime secrets, allowlists and operational data. Cloudflare Workers is a candidate, not a validated deployment decision. No database or shared gateway until required. Preserve existing connector behavior and qualify transport/authentication before migration.

A durable single-use approval ledger is justified only for the guarded runtime continuation candidate: process memory cannot prevent replay across restarts. Read-only operations do not require it. The SQL migration is tested with SQLite; hosted D1 binding and deployment are not approved or qualified. The connector does not create approval records or start new conversations.
