# Changelog

All notable changes to the Meridian Pay API and developer portal are recorded here.

Personal portfolio project by Priyesh Singh (github.com/priyeshrk003). Not affiliated with any company. All data is fictional.

## 2026-12-01

### Added

- OAuth 2.0 client credentials (`POST /oauth/token`) with scopes `quotes:write`, `payments:read`, `payments:write`, `beneficiaries:write`, and `webhooks:manage`.
- FX quotes with locked rate, fee, ~30 second `expires_at`, and status `active | expired | used`.
- Beneficiary CRUD for AU NPP/PayID, SG PayNow, HK FPS, India UPI, and NZ BECS.
- Payments created from `quote_id` and `beneficiary_id`, with list filters and cancel before processing.
- Webhook subscription CRUD and `POST /v1/webhooks/{id}/test`.
- Cursor pagination, `Idempotency-Key` replay rules, RFC 9457 problem details, and rate-limit headers.
- Developer portal with quickstart, API reference, and in-browser sandbox.

### Deprecated

- `GET /v1/rates` indicative pricing. Use `POST /v1/quotes`. Sunset: 1 June 2027.
