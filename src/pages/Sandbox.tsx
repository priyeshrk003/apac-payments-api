import { useEffect, useRef, useState } from 'react'
import { verifyWebhook } from '../lib/hmac'
import type { Rail } from '../lib/rails'
import {
  QUOTE_LOCK_MS,
  SANDBOX_CLIENT_ID,
  SANDBOX_CLIENT_SECRET,
  SANDBOX_WEBHOOK_SECRET,
  SandboxEngine,
  isProblem,
  type Beneficiary,
  type Payment,
  type Quote,
  type WebhookDelivery,
} from '../lib/sandbox/engine'
import { canCancelPayment, quoteStatusAt, type FailureMode } from '../lib/sandbox/machine'

const RAILS: { id: Rail; label: string; currency: string }[] = [
  { id: 'sg_paynow', label: 'SG PayNow', currency: 'SGD' },
  { id: 'au_npp', label: 'AU NPP', currency: 'AUD' },
  { id: 'au_payid', label: 'AU PayID', currency: 'AUD' },
  { id: 'hk_fps', label: 'HK FPS', currency: 'HKD' },
  { id: 'in_upi', label: 'India UPI', currency: 'INR' },
  { id: 'nz_becs', label: 'NZ BECS', currency: 'NZD' },
]

function errorMessage(error: unknown): string {
  if (isProblem(error)) {
    return `${error.status} ${error.code}: ${error.detail}`
  }
  if (error instanceof Error) {
    return error.message
  }
  return 'Unexpected sandbox error'
}

export function Sandbox() {
  const engineRef = useRef<SandboxEngine | null>(null)
  const [clientId, setClientId] = useState(SANDBOX_CLIENT_ID)
  const [clientSecret, setClientSecret] = useState(SANDBOX_CLIENT_SECRET)
  const [token, setToken] = useState<string | null>(null)
  const [amount, setAmount] = useState('1000.00')
  const [rail, setRail] = useState<Rail>('sg_paynow')
  const [failureMode, setFailureMode] = useState<FailureMode>('none')
  const [quote, setQuote] = useState<Quote | null>(null)
  const [beneficiary, setBeneficiary] = useState<Beneficiary | null>(null)
  const [payment, setPayment] = useState<Payment | null>(null)
  const [deliveries, setDeliveries] = useState<WebhookDelivery[]>([])
  const [now, setNow] = useState(() => Date.now())
  const [error, setError] = useState<string | null>(null)
  const [verified, setVerified] = useState<Record<string, boolean>>({})

  function engine(): SandboxEngine {
    if (!engineRef.current) {
      engineRef.current = new SandboxEngine()
    }
    return engineRef.current
  }

  function syncDeliveries() {
    setDeliveries([...engine().deliveries])
  }

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 250)
    return () => window.clearInterval(timer)
  }, [])

  useEffect(() => {
    if (!payment) {
      return
    }
    if (['completed', 'failed', 'cancelled', 'returned'].includes(payment.status)) {
      return
    }
    if (failureMode === 'compliance_hold' && payment.status === 'pending_compliance') {
      return
    }
    const timer = window.setTimeout(() => {
      const sandbox = engineRef.current
      if (!sandbox) {
        return
      }
      void sandbox.advancePayment(payment.id).then((next) => {
        setPayment({ ...next })
        setDeliveries([...sandbox.deliveries])
      })
    }, 900)
    return () => window.clearTimeout(timer)
  }, [failureMode, payment])

  const liveQuote = quote
    ? {
        ...quote,
        status: quoteStatusAt(quote.status, Date.parse(quote.expires_at), now),
      }
    : null
  const remainingMs = liveQuote
    ? Math.max(0, Date.parse(liveQuote.expires_at) - now)
    : QUOTE_LOCK_MS
  const remainingSec = (remainingMs / 1000).toFixed(1)

  async function run(action: () => Promise<void> | void) {
    setError(null)
    try {
      await action()
    } catch (caught) {
      setError(errorMessage(caught))
    }
  }

  return (
    <div className="page">
      <p className="kicker">In-browser mock sandbox</p>
      <h1>Run a payout without leaving the portal.</h1>
      <p className="lede">
        This sandbox never calls a network API. It issues a mock token, locks a
        quote for 30 seconds, creates a payment, and signs webhook events with
        HMAC-SHA256 in Web Crypto.
      </p>

      {error ? <p className="error-banner">{error}</p> : null}

      <div className="sandbox-grid section">
        <section className="card form-grid">
          <h2>1. Token</h2>
          <label>
            Client ID
            <input value={clientId} onChange={(event) => setClientId(event.target.value)} />
          </label>
          <label>
            Client secret
            <input
              value={clientSecret}
              onChange={(event) => setClientSecret(event.target.value)}
            />
          </label>
          <button
            className="btn primary"
            type="button"
            onClick={() =>
              run(() => {
                const issued = engine().issueToken(clientId, clientSecret)
                setToken(issued.access_token)
              })
            }
          >
            Issue token
          </button>
          {token ? <p className="muted">Bearer {token}</p> : null}
        </section>

        <section className="card form-grid">
          <h2>2. Quote</h2>
          <label>
            Source amount (AUD)
            <input value={amount} onChange={(event) => setAmount(event.target.value)} />
          </label>
          <label>
            Destination rail
            <select
              value={rail}
              onChange={(event) => setRail(event.target.value as Rail)}
            >
              {RAILS.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label} · {item.currency}
                </option>
              ))}
            </select>
          </label>
          <button
            className="btn primary"
            type="button"
            disabled={!token}
            onClick={() =>
              run(() => {
                const destination =
                  RAILS.find((item) => item.id === rail)?.currency ?? 'SGD'
                const created = engine().createQuote({
                  source_currency: 'AUD',
                  destination_currency: destination,
                  source_amount: amount,
                })
                setQuote(created)
                setPayment(null)
              })
            }
          >
            Lock quote
          </button>
          {liveQuote ? (
            <>
              <p className={`countdown${liveQuote.status !== 'active' ? ' expired' : ''}`}>
                {liveQuote.status === 'active' ? `${remainingSec}s` : liveQuote.status}
              </p>
              <p className="muted">
                Rate {liveQuote.rate} · fee {liveQuote.fee.amount} {liveQuote.fee.currency} ·
                receives {liveQuote.destination_amount} {liveQuote.destination_currency}
              </p>
              <pre className="code">{JSON.stringify(liveQuote, null, 2)}</pre>
            </>
          ) : null}
        </section>

        <section className="card form-grid">
          <h2>3. Beneficiary</h2>
          <p className="muted">
            Uses a valid sample account for the selected rail, including regex
            checks from the OpenAPI contract.
          </p>
          <button
            className="btn primary"
            type="button"
            disabled={!token}
            onClick={() =>
              run(() => {
                const sandbox = engine()
                const created = sandbox.createBeneficiary(sandbox.defaultBeneficiary(rail))
                setBeneficiary(created)
              })
            }
          >
            Create beneficiary
          </button>
          {beneficiary ? (
            <pre className="code">{JSON.stringify(beneficiary, null, 2)}</pre>
          ) : null}
        </section>

        <section className="card form-grid">
          <h2>4. Payment</h2>
          <label>
            Simulate failure
            <select
              value={failureMode}
              onChange={(event) => {
                const next = event.target.value as FailureMode
                engine().failureMode = next
                setFailureMode(next)
              }}
            >
              <option value="none">None — complete the payout</option>
              <option value="compliance_hold">Compliance hold</option>
              <option value="returned">Returned payment</option>
            </select>
          </label>
          <div className="row">
            <button
              className="btn primary"
              type="button"
              disabled={!liveQuote || !beneficiary}
              onClick={() =>
                run(async () => {
                  if (!liveQuote || !beneficiary) {
                    return
                  }
                  const sandbox = engine()
                  const created = await sandbox.createPayment({
                    quote_id: liveQuote.id,
                    beneficiary_id: beneficiary.id,
                    reference: 'INV-2048 harbour payout',
                  })
                  setQuote({ ...sandbox.refreshQuote(liveQuote.id) })
                  setPayment({ ...created })
                  syncDeliveries()
                })
              }
            >
              Create payment
            </button>
            <button
              className="btn secondary"
              type="button"
              disabled={!payment || !canCancelPayment(payment.status)}
              onClick={() =>
                run(async () => {
                  if (!payment) {
                    return
                  }
                  const cancelled = await engine().cancel(payment.id)
                  setPayment({ ...cancelled })
                  syncDeliveries()
                })
              }
            >
              Cancel
            </button>
            {failureMode === 'compliance_hold' &&
            payment?.status === 'pending_compliance' ? (
              <button
                className="btn secondary"
                type="button"
                onClick={() =>
                  run(async () => {
                    if (!payment) {
                      return
                    }
                    const failed = await engine().failCompliance(payment.id)
                    setPayment({ ...failed })
                    syncDeliveries()
                  })
                }
              >
                Reject compliance
              </button>
            ) : null}
          </div>
          {payment ? (
            <>
              <p>
                Status <span className="status">{payment.status}</span>
                {payment.failure_code ? ` · ${payment.failure_code}` : ''}
              </p>
              <pre className="code">{JSON.stringify(payment, null, 2)}</pre>
            </>
          ) : null}
        </section>
      </div>

      <section className="section">
        <h2>5. Webhook event timeline</h2>
        <p className="muted">
          Signing secret <code>{SANDBOX_WEBHOOK_SECRET}</code>. Each event shows
          the JSON payload and the timestamped <code>Meridian-Signature</code>{' '}
          header.
        </p>
        <div className="timeline">
          {deliveries.length === 0 ? (
            <p className="muted">Create a payment to emit the first event.</p>
          ) : (
            deliveries.map((delivery) => (
              <article
                className={`card event${
                  delivery.event_type.includes('failed') ||
                  delivery.event_type.includes('returned')
                    ? ' fail'
                    : ''
                }`}
                key={delivery.id}
              >
                <p>
                  <strong>{delivery.event_type}</strong> · {delivery.timestamp}
                </p>
                <p className="muted">
                  Meridian-Signature: {delivery.signature_header}
                </p>
                <pre className="code">{JSON.stringify(delivery.payload, null, 2)}</pre>
                <button
                  className="btn secondary"
                  type="button"
                  onClick={() =>
                    run(async () => {
                      const ok = await verifyWebhook(
                        SANDBOX_WEBHOOK_SECRET,
                        delivery.body,
                        delivery.signature_header,
                      )
                      setVerified((current) => ({ ...current, [delivery.id]: ok }))
                    })
                  }
                >
                  Verify signature
                </button>
                {delivery.id in verified ? (
                  <p className="muted">
                    {verified[delivery.id] ? 'Signature valid' : 'Signature invalid'}
                  </p>
                ) : null}
              </article>
            ))
          )}
        </div>
      </section>
    </div>
  )
}
