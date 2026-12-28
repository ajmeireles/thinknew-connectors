# Architecture

One repository, independent connector modules. OpenHands first. Extract shared code only when justified. Separate public source from private runtime secrets, allowlists and operational data. Cloudflare Workers is a candidate, not a validated deployment decision. No database or shared gateway until required. Preserve existing connector behavior and qualify transport/authentication before migration.
