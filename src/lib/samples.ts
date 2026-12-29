export type SampleLang = 'curl' | 'python' | 'javascript'

export type SampleSet = Record<SampleLang, string>

const BASE = 'https://api.sandbox.meridianpay.example'

export const QUICKSTART_SAMPLES: { id: string; title: string; samples: SampleSet }[] = [
  {
    id: 'token',
    title: '1. Issue a token',
    samples: {
      curl: `curl -sS -X POST ${BASE}/oauth/token \\
  -H 'Api-Version: 2026-12-01' \\
  -H 'Content-Type: application/x-www-form-urlencoded' \\
  -d 'grant_type=client_credentials' \\
  -d 'client_id=mrd_test_harbourline' \\
  -d 'client_secret=mrd_secret_sandbox_only' \\
  -d 'scope=quotes:write payments:read payments:write beneficiaries:write webhooks:manage'`,
      python: `import requests

response = requests.post(
    "${BASE}/oauth/token",
    headers={"Api-Version": "2026-12-01"},
    data={
        "grant_type": "client_credentials",
        "client_id": "mrd_test_harbourline",
        "client_secret": "mrd_secret_sandbox_only",
        "scope": "quotes:write payments:read payments:write beneficiaries:write webhooks:manage",
    },
    timeout=10,
)
response.raise_for_status()
token = response.json()["access_token"]`,
      javascript: `const body = new URLSearchParams({
  grant_type: 'client_credentials',
  client_id: 'mrd_test_harbourline',
  client_secret: 'mrd_secret_sandbox_only',
  scope: 'quotes:write payments:read payments:write beneficiaries:write webhooks:manage',
})

const response = await fetch('${BASE}/oauth/token', {
  method: 'POST',
  headers: {
    'Api-Version': '2026-12-01',
    'Content-Type': 'application/x-www-form-urlencoded',
  },
  body,
})
const { access_token: token } = await response.json()`,
    },
  },
  {
    id: 'quote',
    title: '2. Lock an FX quote',
    samples: {
      curl: `curl -sS -X POST ${BASE}/v1/quotes \\
  -H "Authorization: Bearer $TOKEN" \\
  -H 'Api-Version: 2026-12-01' \\
  -H 'Idempotency-Key: 8f2c1a90-4b77-4d2e-9c11-0a1b2c3d4e5f' \\
  -H 'Content-Type: application/json' \\
  -d '{"source_currency":"AUD","destination_currency":"SGD","source_amount":"1000.00"}'`,
      python: `quote = requests.post(
    "${BASE}/v1/quotes",
    headers={
        "Authorization": f"Bearer {token}",
        "Api-Version": "2026-12-01",
        "Idempotency-Key": "8f2c1a90-4b77-4d2e-9c11-0a1b2c3d4e5f",
    },
    json={
        "source_currency": "AUD",
        "destination_currency": "SGD",
        "source_amount": "1000.00",
    },
    timeout=10,
).json()
# quote["expires_at"] is about 30 seconds after creation`,
      javascript: `const quote = await fetch('${BASE}/v1/quotes', {
  method: 'POST',
  headers: {
    Authorization: \`Bearer \${token}\`,
    'Api-Version': '2026-12-01',
    'Idempotency-Key': '8f2c1a90-4b77-4d2e-9c11-0a1b2c3d4e5f',
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    source_currency: 'AUD',
    destination_currency: 'SGD',
    source_amount: '1000.00',
  }),
}).then((res) => res.json())`,
    },
  },
  {
    id: 'beneficiary',
    title: '3. Register a beneficiary',
    samples: {
      curl: `curl -sS -X POST ${BASE}/v1/beneficiaries \\
  -H "Authorization: Bearer $TOKEN" \\
  -H 'Api-Version: 2026-12-01' \\
  -H 'Idempotency-Key: 1a2b3c4d-5e6f-7081-92a3-b4c5d6e7f809' \\
  -H 'Content-Type: application/json' \\
  -d '{
    "name": "Lotus Circuit Pte Ltd",
    "country": "SG",
    "account": {
      "rail": "sg_paynow",
      "proxy_type": "uen",
      "proxy_value": "201912345A"
    }
  }'`,
      python: `beneficiary = requests.post(
    "${BASE}/v1/beneficiaries",
    headers={
        "Authorization": f"Bearer {token}",
        "Api-Version": "2026-12-01",
        "Idempotency-Key": "1a2b3c4d-5e6f-7081-92a3-b4c5d6e7f809",
    },
    json={
        "name": "Lotus Circuit Pte Ltd",
        "country": "SG",
        "account": {
            "rail": "sg_paynow",
            "proxy_type": "uen",
            "proxy_value": "201912345A",
        },
    },
    timeout=10,
).json()`,
      javascript: `const beneficiary = await fetch('${BASE}/v1/beneficiaries', {
  method: 'POST',
  headers: {
    Authorization: \`Bearer \${token}\`,
    'Api-Version': '2026-12-01',
    'Idempotency-Key': '1a2b3c4d-5e6f-7081-92a3-b4c5d6e7f809',
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    name: 'Lotus Circuit Pte Ltd',
    country: 'SG',
    account: {
      rail: 'sg_paynow',
      proxy_type: 'uen',
      proxy_value: '201912345A',
    },
  }),
}).then((res) => res.json())`,
    },
  },
  {
    id: 'payment',
    title: '4. Create a payment',
    samples: {
      curl: `curl -sS -X POST ${BASE}/v1/payments \\
  -H "Authorization: Bearer $TOKEN" \\
  -H 'Api-Version: 2026-12-01' \\
  -H 'Idempotency-Key: 0f1e2d3c-4b5a-6978-8796-a5b4c3d2e1f0' \\
  -H 'Content-Type: application/json' \\
  -d '{"quote_id":"'"$QUOTE_ID"'","beneficiary_id":"'"$BENEFICIARY_ID"'","reference":"INV-2048 harbour payout"}'`,
      python: `payment = requests.post(
    "${BASE}/v1/payments",
    headers={
        "Authorization": f"Bearer {token}",
        "Api-Version": "2026-12-01",
        "Idempotency-Key": "0f1e2d3c-4b5a-6978-8796-a5b4c3d2e1f0",
    },
    json={
        "quote_id": quote["id"],
        "beneficiary_id": beneficiary["id"],
        "reference": "INV-2048 harbour payout",
    },
    timeout=10,
).json()`,
      javascript: `const payment = await fetch('${BASE}/v1/payments', {
  method: 'POST',
  headers: {
    Authorization: \`Bearer \${token}\`,
    'Api-Version': '2026-12-01',
    'Idempotency-Key': '0f1e2d3c-4b5a-6978-8796-a5b4c3d2e1f0',
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    quote_id: quote.id,
    beneficiary_id: beneficiary.id,
    reference: 'INV-2048 harbour payout',
  }),
}).then((res) => res.json())`,
    },
  },
  {
    id: 'webhook',
    title: '5. Subscribe to webhooks',
    samples: {
      curl: `curl -sS -X POST ${BASE}/v1/webhooks \\
  -H "Authorization: Bearer $TOKEN" \\
  -H 'Api-Version: 2026-12-01' \\
  -H 'Idempotency-Key: 9a8b7c6d-5e4f-3210-abcd-ef1234567890' \\
  -H 'Content-Type: application/json' \\
  -d '{
    "url": "https://hooks.harbourline.example/meridian",
    "events": ["payment.completed", "payment.returned", "payment.failed"]
  }'`,
      python: `webhook = requests.post(
    "${BASE}/v1/webhooks",
    headers={
        "Authorization": f"Bearer {token}",
        "Api-Version": "2026-12-01",
        "Idempotency-Key": "9a8b7c6d-5e4f-3210-abcd-ef1234567890",
    },
    json={
        "url": "https://hooks.harbourline.example/meridian",
        "events": ["payment.completed", "payment.returned", "payment.failed"],
    },
    timeout=10,
).json()
# Persist webhook["secret"] — it is shown only once.`,
      javascript: `const webhook = await fetch('${BASE}/v1/webhooks', {
  method: 'POST',
  headers: {
    Authorization: \`Bearer \${token}\`,
    'Api-Version': '2026-12-01',
    'Idempotency-Key': '9a8b7c6d-5e4f-3210-abcd-ef1234567890',
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    url: 'https://hooks.harbourline.example/meridian',
    events: ['payment.completed', 'payment.returned', 'payment.failed'],
  }),
}).then((res) => res.json())
// Persist webhook.secret — it is shown only once.`,
    },
  },
]
