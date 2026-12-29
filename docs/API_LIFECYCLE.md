# API lifecycle

Every Meridian Pay surface moves through the same stages. The OpenAPI spec is the contract at each stage.

Personal portfolio project by Priyesh Singh (github.com/priyeshrk003). Not affiliated with any company. All data is fictional.

## 1. Design review

- Product writes the problem, personas, and success metrics (see [PRD.md](./PRD.md)).
- API design proposes paths, scopes, errors, and rail schemas.
- Review checks idempotency, pagination, versioning, and webhook events.
- Exit criteria: OpenAPI 3.1 draft with `operationId`, examples, and `application/problem+json` errors; Spectral lint green.

## 2. Beta

- Sandbox only. Breaking changes are allowed but listed in the changelog.
- Docs mark the surface as beta.
- Design partners run the five-minute quickstart and webhook verification.
- Exit criteria: time-to-first-call ≤ 5 minutes for new sandbox clients; no open contract defects on rails in scope.

## 3. GA

- Production keys, published support window, and SLA on webhook delivery.
- Only additive changes on the current `Api-Version`.
- Metrics from the PRD are reviewed weekly: error rate, p95 latency, webhook success.

## 4. Deprecated

- Successor exists, or the surface is being removed.
- Responses include `Deprecation` and `Sunset`.
- Changelog and portal banner carry the migration path.
- Minimum notice: six months. See [VERSIONING.md](./VERSIONING.md).

## 5. Sunset

- After the Sunset date the operation returns `410` with code `version_sunset`.
- Spec marks the path removed in the next dated version.
- Support answers migration questions for 30 days after Sunset, then closes the ticket category.

## Current inventory

| Surface | Stage | Notes |
| --- | --- | --- |
| `POST /oauth/token` | GA | Client credentials |
| Quotes, beneficiaries, payments, webhooks | GA | Version `2026-12-01` |
| `GET /v1/rates` | Deprecated | Sunset 1 June 2027; use quotes |
