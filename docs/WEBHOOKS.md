# Webhooks

Meridian Pay delivers HTTPS POST events to subscribed endpoints. Verify every payload before acting on it.

Personal portfolio project by Priyesh Singh (github.com/priyeshrk003). Not affiliated with any company. All data is fictional.

## Event catalogue

| Event | When it fires |
| --- | --- |
| `quote.expired` | An unused quote passed `expires_at` |
| `payment.created` | `POST /v1/payments` accepted the payout |
| `payment.pending_compliance` | Payment entered compliance review |
| `payment.processing` | Payment was released to the destination rail |
| `payment.completed` | Destination rail confirmed credit |
| `payment.failed` | Payment stopped, including compliance rejection |
| `payment.cancelled` | Client cancelled before processing |
| `payment.returned` | Destination rail returned the funds |
| `beneficiary.created` | Beneficiary registered |
| `beneficiary.updated` | Beneficiary changed |
| `beneficiary.deleted` | Beneficiary removed |
| `webhook.test` | `POST /v1/webhooks/{id}/test` |

## Payload

```json
{
  "id": "evt_01J8K7EE55FF66GG77HH88II",
  "object": "event",
  "type": "payment.completed",
  "created": 1798528824,
  "data": {
    "object": {
      "id": "pay_01J8K5CC33DD44EE55FF66GG",
      "object": "payment",
      "quote_id": "qt_01J8K3M2N4P5Q6R7S8T9ABCD",
      "beneficiary_id": "ben_01J8K4AA11BB22CC33DD44EE",
      "status": "completed",
      "source_currency": "AUD",
      "destination_currency": "SGD",
      "source_amount": "1000.00",
      "destination_amount": "872.45",
      "fee": { "amount": "4.50", "currency": "AUD" },
      "reference": "INV-2048 harbour payout",
      "failure_code": null,
      "created_at": "2026-12-29T07:20:12Z",
      "updated_at": "2026-12-29T07:20:24Z"
    }
  }
}
```

`payment.returned` sets `failure_code` to `rail_returned`. A compliance rejection sets `failure_code` to `compliance_hold` and status `failed`.

## Signature

Each delivery includes:

```http
Meridian-Signature: t=1798528824,v1=5f8c...hex
```

Construction:

1. Take the raw request body bytes as received.
2. Build `signed_payload = "{t}.{body}"`.
3. Compute `HMAC-SHA256(secret, signed_payload)` and hex-encode it.
4. Compare with `v1` using a constant-time equality check.
5. Reject timestamps older than five minutes to limit replay.

The signing secret is returned only when the subscription is created.

## Retries

If the endpoint does not return a 2xx within 10 seconds, Meridian Pay retries with exponential backoff for 24 hours:

| Attempt | Delay after previous failure |
| --- | --- |
| 1 | immediate |
| 2 | 30 seconds |
| 3 | 2 minutes |
| 4 | 10 minutes |
| 5 | 30 minutes |
| 6 | 2 hours |
| 7 | 6 hours |
| 8 | 12 hours |

After 24 hours the event is marked `exhausted`. Consumers must treat delivery as at-least-once and key side effects on `event.id`.

## Verify in Python

```python
import hashlib
import hmac
import time

def verify_meridian_webhook(secret: str, body: bytes, header: str, tolerance: int = 300) -> bool:
    parts = dict(item.split("=", 1) for item in header.split(","))
    timestamp = int(parts["t"])
    expected = parts["v1"]
    if abs(time.time() - timestamp) > tolerance:
        return False
    signed = f"{timestamp}.".encode("utf-8") + body
    digest = hmac.new(secret.encode("utf-8"), signed, hashlib.sha256).hexdigest()
    return hmac.compare_digest(digest, expected)
```

## Verify in JavaScript

```javascript
import { createHmac, timingSafeEqual } from 'node:crypto'

export function verifyMeridianWebhook(secret, body, header, tolerance = 300) {
  const parts = Object.fromEntries(header.split(',').map((item) => item.trim().split('=')))
  const timestamp = Number(parts.t)
  if (!Number.isFinite(timestamp) || Math.abs(Date.now() / 1000 - timestamp) > tolerance) {
    return false
  }
  const digest = createHmac('sha256', secret).update(`${timestamp}.${body}`).digest('hex')
  const left = Buffer.from(digest, 'utf8')
  const right = Buffer.from(parts.v1 ?? '', 'utf8')
  return left.length === right.length && timingSafeEqual(left, right)
}
```

The in-browser sandbox computes the same header with Web Crypto so you can copy a payload and signature into these snippets.
