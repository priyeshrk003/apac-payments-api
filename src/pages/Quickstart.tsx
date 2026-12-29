import { CodeTabs } from '../components/CodeTabs'
import { QUICKSTART_SAMPLES } from '../lib/samples'

export function Quickstart() {
  return (
    <div className="page">
      <p className="kicker">Five-minute quickstart</p>
      <h1>Token, quote, beneficiary, payment, webhook.</h1>
      <p className="lede">
        Use the sandbox host `https://api.sandbox.meridianpay.example`. Pin
        `Api-Version: 2026-12-01`. Send `Idempotency-Key` on every POST that
        creates a resource. The same flow runs in the in-browser sandbox with
        mock data.
      </p>
      {QUICKSTART_SAMPLES.map((step) => (
        <section className="section" key={step.id}>
          <h2>{step.title}</h2>
          <CodeTabs samples={step.samples} />
        </section>
      ))}
      <section className="section">
        <h2>What to check next</h2>
        <ul>
          <li>Replay the quote POST with the same idempotency key and body.</li>
          <li>Wait 30 seconds and confirm payment creation returns `quote_expired`.</li>
          <li>Verify `Meridian-Signature` with the snippets in the webhooks guide.</li>
        </ul>
        <p>
          <a href="#/sandbox">Run the flow in the sandbox</a>
          {' · '}
          <a href="#/reference">Open the API reference</a>
        </p>
      </section>
    </div>
  )
}
