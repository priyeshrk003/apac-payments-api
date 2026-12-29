# Meridian Pay roadmap

Three-quarter plan for the fictional Meridian Pay API. Scores use RICE: Reach × Impact × Confidence / Effort. Reach is relative developer accounts per quarter (1–10). Impact is 0.25–3. Confidence is 0–1. Effort is person-weeks.

Personal portfolio project by Priyesh Singh (github.com/priyeshrk003). Not affiliated with any company. All data is fictional.

## Quarter 1 — Contract and sandbox (now)

Theme: make the first successful payout boring.

| Item | Reach | Impact | Confidence | Effort | RICE | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| OpenAPI 3.1 + portal reference | 10 | 3 | 0.9 | 3 | 9.0 | Source of truth for SDKs and the portal |
| OAuth client credentials + scopes | 10 | 3 | 0.9 | 2 | 13.5 | Required before any `/v1` call |
| Quotes with 30s lock | 9 | 3 | 0.8 | 3 | 7.2 | Core FX product |
| Five APAC rails with validation | 8 | 3 | 0.8 | 4 | 4.8 | NPP/PayID, PayNow, FPS, UPI, BECS |
| In-browser sandbox + failure toggle | 9 | 2 | 0.9 | 3 | 5.4 | Time-to-first-call |
| Webhook signatures + test endpoint | 8 | 3 | 0.85 | 2 | 10.2 | Unblocks production readiness |

## Quarter 2 — Production controls

Theme: partners can go live without inventing retry and version policy.

| Item | Reach | Impact | Confidence | Effort | RICE | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| Idempotency store (24h) | 8 | 3 | 0.9 | 3 | 7.2 | Safe POST retries |
| Cursor pagination on all lists | 7 | 2 | 0.9 | 2 | 6.3 | Payments and beneficiaries |
| Rate-limit headers + 429 | 7 | 2 | 0.85 | 2 | 6.0 | Predictable backoff |
| Dated version + Sunset headers | 6 | 2 | 0.8 | 2 | 4.8 | `GET /v1/rates` deprecation |
| Compliance hold simulation | 5 | 2 | 0.7 | 3 | 2.3 | Sandbox parity with ops review |
| Payment list filters | 6 | 1 | 0.9 | 1 | 5.4 | Finance-ops reconciliation |

## Quarter 3 — Corridor expansion and operability

Theme: more destinations, fewer silent failures.

| Item | Reach | Impact | Confidence | Effort | RICE | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| Additional rails (PromptPay, DuitNow) | 6 | 2 | 0.6 | 5 | 1.4 | After current rails are stable |
| Webhook delivery dashboard | 5 | 2 | 0.7 | 4 | 1.8 | Replay and attempt history |
| Quote webhooks (`quote.expired`) | 6 | 1 | 0.8 | 2 | 2.4 | Avoid polling |
| Official TypeScript SDK | 7 | 2 | 0.7 | 4 | 2.5 | Generated from OpenAPI |
| Returned-payment reason codes | 6 | 2 | 0.8 | 2 | 4.8 | Rail-specific `failure_code` |
| p95 latency budget alerts | 4 | 1 | 0.8 | 2 | 1.6 | Protects the 400 ms quote/payment target |

## Sequencing

Q1 ships the contract, sandbox, and docs. Q2 hardens the behaviours partners hit on day two: retries, pagination, limits, and versioning. Q3 expands corridors only after webhook success and error-rate metrics from the PRD stay inside target for four consecutive weeks.
