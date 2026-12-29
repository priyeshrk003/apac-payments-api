# Meridian Pay

APAC cross-border payments and FX API: OpenAPI 3.1 contract, developer portal, in-browser sandbox, and product docs.

**Live portal:** https://priyeshrk003.github.io/apac-payments-api/

Personal portfolio project by Priyesh Singh (github.com/priyeshrk003). Not affiliated with any company. All data is fictional.

## Overview

Meridian Pay is a fictional API product for quoting FX and paying out on public APAC rails: Australia NPP/PayID, Singapore PayNow, Hong Kong FPS, India UPI, and New Zealand BECS. The repository is a product-management portfolio piece covering the contract, lifecycle, and developer experience around that API.

## Screenshots

![Landing page](docs/screenshots/landing.png)

![Quickstart](docs/screenshots/quickstart.png)

![API reference](docs/screenshots/reference.png)

![Sandbox](docs/screenshots/sandbox.png)

## Features

- OpenAPI 3.1 spec with OAuth 2.0 client credentials, scoped resources, and rail `oneOf` schemas
- FX quotes with locked rate, fee, ~30s expiry, and `active | expired | used`
- Beneficiaries and payments with a documented lifecycle and cancel-before-processing
- Webhook subscriptions, test events, exponential-backoff retries, and timestamped HMAC-SHA256 signatures
- Cursor pagination, `Idempotency-Key` replay/conflict rules, RFC 9457 errors, rate-limit headers
- Date-based versioning (`Api-Version: 2026-12-01`) with `Deprecation` / `Sunset` on `GET /v1/rates`
- Static developer portal: landing, 5-minute quickstart, Scalar API reference, mock sandbox, rendered docs
- curl / Python / JavaScript samples and a dark/light theme

## Repository structure

```
spec/openapi.yaml          OpenAPI 3.1 contract
docs/                      PRD, roadmap, versioning, webhooks, lifecycle
docs/screenshots/          Portal screenshots
src/                       Vite + React developer portal
src/lib/                   Rail regexes, HMAC, sandbox state machine
tests/                     Vitest coverage for sandbox, rails, HMAC
.github/workflows/         CI and GitHub Pages deploy
CHANGELOG.md
```

## Local run

```bash
npm ci
npm run dev
```

The dev server serves the portal at `http://localhost:5173/apac-payments-api/`.

```bash
npm run lint:spec
npm run lint
npm test
npm run build
npm run preview
```

Preview is served under `/apac-payments-api/` to match GitHub Pages.

## Stack

- OpenAPI 3.1, Spectral
- Vite, TypeScript, React
- Scalar API reference
- Vitest, ESLint
- GitHub Actions, GitHub Pages

## Disclaimer

Personal portfolio project by Priyesh Singh (github.com/priyeshrk003). Not affiliated with any company. All data is fictional.
