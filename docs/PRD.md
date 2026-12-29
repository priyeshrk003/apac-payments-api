# Meridian Pay — Product Requirements Document

**Product:** Meridian Pay API  
**Version:** 2026-12-01  
**Status:** Portfolio specification  
**Author:** Priyesh Singh

Personal portfolio project by Priyesh Singh (github.com/priyeshrk003). Not affiliated with any company. All data is fictional.

## Problem

Finance and engineering teams that pay suppliers across Australia, Singapore, Hong Kong, India, and New Zealand still stitch together local rails, FX desks, and spreadsheet reconciliation. Public APIs in this corridor often hide rate locks, treat local addressing (PayID, PayNow, FPS, UPI, BECS) as an afterthought, and leave webhook verification as a blog post rather than a contract.

Developers need one API that:

- locks an FX quote long enough to create a payment
- validates destination details against the rail that will actually clear the funds
- reports payment state through signed webhooks
- behaves the same in sandbox and production, including idempotency and errors

## Personas

### Fintech developer (primary)

Builds payouts into a marketplace, payroll, or treasury product. Cares about time-to-first-call, copy-pasteable samples, deterministic sandbox failures, and webhook signatures that can be verified in CI.

### SME finance-ops lead

Runs weekly supplier payments from a mid-market exporter. Cares about landed amounts, fee transparency, cancellations before processing, and a clear returned-payment reason.

### Partner platform

Embeds Meridian Pay behind its own UI. Cares about OAuth scopes, idempotent retries, cursor pagination, version headers, and a published deprecation window.

## Goals

1. A developer can complete token → quote → beneficiary → payment → webhook in five minutes using the sandbox.
2. Every APAC rail in scope has machine-readable validation and examples in the OpenAPI spec.
3. Payment state is observable without polling, with signed webhooks and a documented retry policy.
4. Breaking changes follow a dated version and a sunset window of at least six months.

## Success metrics

| Metric | Definition | Target at GA |
| --- | --- | --- |
| Time-to-first-call | Minutes from sandbox credential issue to first `201` on `POST /v1/quotes` | ≤ 5 minutes median |
| Sandbox → production conversion | Share of sandbox clients that create a live key within 30 days | ≥ 25% |
| Webhook delivery success | Events acknowledged with 2xx within 24 hours, including retries | ≥ 99.5% |
| Error rate | 5xx responses / total `/v1` requests | ≤ 0.1% |
| p95 latency | `POST /v1/quotes` and `POST /v1/payments` excluding rail settlement | ≤ 400 ms |

## Scope

- OAuth 2.0 client credentials and scoped access tokens
- FX quotes with a ~30 second lock, fee, and `active | expired | used` status
- Beneficiary CRUD for AU NPP/PayID, SG PayNow, HK FPS, India UPI, NZ BECS
- Payments created from `quote_id` + `beneficiary_id`, with cancel before processing
- Webhook subscriptions, test events, HMAC-SHA256 signatures
- Cursor pagination, idempotency keys, RFC 9457 errors, rate-limit headers
- Date-based versioning (`Api-Version: 2026-12-01`)

## Non-goals

- Real money movement, KYC collection UI, or custody of customer funds
- Card acquiring, wallets, or consumer checkout
- Instant FX trading or speculative positions
- Coverage of every APAC rail (for example PromptPay, DuitNow, or QRIS) in this version
- A hosted dashboard for end customers

## Risks

| Risk | Impact | Mitigation |
| --- | --- | --- |
| Quote lock too short for slow clients | Failed payments, support load | Document the 30s window; return `expires_at`; sandbox countdown |
| Rail field drift (PayID, UEN, IFSC) | Rejected payouts | Regex in spec + sandbox; corridor-specific examples |
| Webhook retries causing duplicate side effects | Double fulfilment | Event IDs, signed timestamps, idempotent consumer guidance |
| Version header ignored by clients | Surprise breaks | Default to current version; `Deprecation` / `Sunset` headers |
| Sandbox too unlike production errors | Failed go-live | Same problem+json codes and lifecycle in both environments |

## Launch plan

1. **Design review** — freeze the OpenAPI 3.1 contract, error catalogue, and rail schemas.
2. **Private beta** — sandbox only; five design partners; weekly office hours.
3. **Public beta** — developer portal, quickstart, webhook tester, status `beta` on the docs.
4. **GA** — production keys, SLA on webhook delivery, published support window.
5. **First deprecation cycle** — retire `GET /v1/rates` after quotes fully replace indicative pricing.

See [API_LIFECYCLE.md](./API_LIFECYCLE.md), [VERSIONING.md](./VERSIONING.md), and [ROADMAP.md](./ROADMAP.md).
