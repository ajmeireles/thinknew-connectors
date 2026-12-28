# Validation

Record revision, environment, commands, outcome, evidence and limitations. PASS means directly observed scoped behavior; MOCK_PASS means synthetic dependencies; REPORTED_PASS means unverified reported outcome; FAIL, BLOCKED and NOT_TESTED distinguish other states. Offline checks never imply live access. Test unauthorized clients, repository/branch mismatch, secret redaction and existing behavior before live integration. Fresh-agent continuity test: provide only repository URL and request objective, restrictions, status and next action without writes. Compare against canonical files and issues.

### Runtime and transport candidate — 2026-12-28

Local reproducibility: Node 24.24.0, npm 11.21.3; npm ci --offline --ignore-scripts --no-audit --no-fund, 87 Node tests, 3 Python bootstrap tests, diff whitespace all PASS. The upstream fetches use synthetic fixtures (MOCK_PASS); SQLite executes the actual atomic SQL; two official SDK clients use real protocol transport with in-process HTTP Request/Response (legacy and modern). Hosted D1, real Cloud/runtime API authentication, execution, end-to-end deployment, concurrency with external writers, OAuth and provider cost claims NOT TESTED. No credentials or real agent conversations used.

## Verified hosted CI — 2026-12-28

[Run 52204199453](https://github.com/ajmeireles/thinknew-connectors/actions/runs/52204199453), job 161432788018, exact functional revision `b1d5c30c3428fa184440de568a071c8a431473cd`: direct logs inspected; Node 24.24.0, Python 3.14.4, 76 connector/continuation tests (mock upstream, actual SQLite), 11 SDK tests (actual SDK client/handler, in-process HTTP), 3 Python bootstrap tests; **90/90, zero failures**. Frozen npm ci installed 15 packages. No live OpenHands credentials, tasks, new conversations or deployments. Hosted SQL binding, cloud continuation, operational safety and billing remain unqualified. Next: review PR #2 and independently qualify activation prerequisites without starting a live task.
