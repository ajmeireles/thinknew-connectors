# Cross-Project Connector Knowledge

This repository is the shared source for reusable connector and integration knowledge across ThinkNew projects.

## Routing rule

- General connector architecture, contracts, authentication, authorization and integration behavior belong here.
- General provider and platform capability evidence belongs in [thinknew-infrastructure](https://github.com/ajmeireles/thinknew-infrastructure).
- Product-specific mappings and business rules belong in the product repository.
- Chat conversations are temporary context, not the authoritative knowledge base.

## Required evidence

Every reusable connector finding should record:

- connector or provider;
- exact contract and version where applicable;
- authentication and permission scope;
- test environment and procedure;
- observed result;
- error and limitation behavior;
- quota or cost implications;
- reusable implementation guidance.

Use explicit states: DOCUMENTED, RESEARCHED, REPORTED, VERIFIED, PASS, FAIL, BLOCKED, and NOT_TESTED.

A connector must not be described as available merely because its interface is documented. Access, scope, implementation and validation remain separate claims.

## Reuse workflow

1. Search this repository and the infrastructure repository before creating a new integration pattern.
2. Reuse existing tested contracts where possible.
3. Verify current official documentation and version compatibility.
4. Run a bounded test without exposing credentials or customer data.
5. Record reusable results here and link product-specific consumers.
