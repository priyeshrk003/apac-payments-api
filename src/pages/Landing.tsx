const CORRIDORS = [
  { pair: 'AUD → SGD', rail: 'PayNow / UEN or mobile' },
  { pair: 'AUD → HKD', rail: 'FPS ID, mobile, or email' },
  { pair: 'AUD → INR', rail: 'UPI VPA or IFSC + account' },
  { pair: 'AUD → NZD', rail: 'BECS 12-3456-0123456-00' },
  { pair: 'SGD → AUD', rail: 'NPP BSB + account or PayID' },
]

export function Landing() {
  return (
    <div className="page">
      <section className="hero">
        <div>
          <p className="kicker">APAC cross-border payments API</p>
          <h1>Lock the rate. Pay the local rail. Watch the webhook.</h1>
          <p className="lede">
            Meridian Pay is a fictional API for quoting FX and paying out across
            Australia, Singapore, Hong Kong, India, and New Zealand. One OAuth
            token, a 30-second quote lock, and signed payment events.
          </p>
          <div className="hero-actions">
            <a className="btn primary" href="#/quickstart">
              Start the 5-minute quickstart
            </a>
            <a className="btn secondary" href="#/sandbox">
              Open the sandbox
            </a>
          </div>
        </div>
        <aside className="card">
          <p className="kicker">Live corridors</p>
          <div className="chip-row" style={{ marginTop: '0.8rem' }}>
            {CORRIDORS.map((item) => (
              <span className="chip" key={item.pair}>
                {item.pair}
              </span>
            ))}
          </div>
          <p className="muted">
            Destination details are validated per rail: 6-digit BSB, PayID,
            PayNow UEN, FPS ID, UPI VPA, and NZ BECS account form.
          </p>
        </aside>
      </section>

      <section className="section">
        <h2>Built for API product work</h2>
        <div className="grid-3">
          <article className="card">
            <h3>Quotes that expire</h3>
            <p className="muted">
              POST /v1/quotes returns a locked rate, fee, and expires_at.
              Status moves from active to expired or used.
            </p>
          </article>
          <article className="card">
            <h3>Rails as a contract</h3>
            <p className="muted">
              Beneficiaries use oneOf with a discriminator. Regexes live in the
              OpenAPI spec, not in a PDF appendix.
            </p>
          </article>
          <article className="card">
            <h3>Lifecycle you can test</h3>
            <p className="muted">
              Payments move from created to pending_compliance to processing,
              then complete, fail, cancel, or return. Webhooks are HMAC-signed.
            </p>
          </article>
        </div>
      </section>

      <section className="section">
        <h2>Corridors and rails</h2>
        <div className="grid-2">
          {CORRIDORS.map((item) => (
            <article className="card" key={item.pair}>
              <h3>{item.pair}</h3>
              <p className="muted">{item.rail}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  )
}
