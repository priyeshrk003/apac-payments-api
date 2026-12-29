import { describe, expect, it } from 'vitest'
import {
  cancelPayment,
  canCancelPayment,
  failHeldPayment,
  happyPathStatuses,
  markQuoteUsed,
  nextPaymentStatus,
  quoteStatusAt,
} from '../src/lib/sandbox/machine'
import { SandboxEngine } from '../src/lib/sandbox/engine'

describe('payment state machine', () => {
  it('walks the happy path from created to completed', () => {
    const path = ['created']
    let status = path[0] as ReturnType<typeof nextPaymentStatus>
    while (status !== 'completed') {
      status = nextPaymentStatus(status, 'none')
      path.push(status)
    }
    expect(path).toEqual(happyPathStatuses())
  })

  it('holds a payment in pending_compliance when the failure toggle is set', () => {
    expect(nextPaymentStatus('created', 'compliance_hold')).toBe('pending_compliance')
    expect(nextPaymentStatus('pending_compliance', 'compliance_hold')).toBe(
      'pending_compliance',
    )
  })

  it('returns a payment after processing when the returned toggle is set', () => {
    expect(nextPaymentStatus('pending_compliance', 'returned')).toBe('processing')
    expect(nextPaymentStatus('processing', 'returned')).toBe('returned')
  })

  it('allows cancel only from created or pending_compliance', () => {
    expect(canCancelPayment('created')).toBe(true)
    expect(canCancelPayment('pending_compliance')).toBe(true)
    expect(canCancelPayment('processing')).toBe(false)
    expect(cancelPayment('created')).toBe('cancelled')
    expect(() => cancelPayment('processing')).toThrow(/cannot be cancelled/)
  })

  it('fails a held payment from pending_compliance', () => {
    expect(failHeldPayment('pending_compliance')).toBe('failed')
    expect(() => failHeldPayment('processing')).toThrow(/held payment/)
  })

  it('expires an active quote after the lock window', () => {
    expect(quoteStatusAt('active', 1_000, 999)).toBe('active')
    expect(quoteStatusAt('active', 1_000, 1_000)).toBe('expired')
    expect(quoteStatusAt('used', 1_000, 2_000)).toBe('used')
  })

  it('marks an active quote as used', () => {
    expect(markQuoteUsed('active')).toBe('used')
    expect(() => markQuoteUsed('expired')).toThrow(/cannot be used/)
  })
})

describe('sandbox engine', () => {
  it('rejects payment creation after the quote expires', async () => {
    const engine = new SandboxEngine()
    engine.issueToken('mrd_test_harbourline', 'mrd_secret_sandbox_only')
    const quote = engine.createQuote(
      {
        source_currency: 'AUD',
        destination_currency: 'SGD',
        source_amount: '1000.00',
      },
      1_000,
    )
    const beneficiary = engine.createBeneficiary(engine.defaultBeneficiary('sg_paynow'))
    await expect(
      engine.createPayment(
        { quote_id: quote.id, beneficiary_id: beneficiary.id },
        1_000 + 30_000,
      ),
    ).rejects.toMatchObject({ code: 'quote_expired' })
  })

  it('records signed webhook events along the happy path', async () => {
    const engine = new SandboxEngine()
    engine.issueToken('mrd_test_harbourline', 'mrd_secret_sandbox_only')
    const quote = engine.createQuote({
      source_currency: 'AUD',
      destination_currency: 'SGD',
      source_amount: '250.00',
    })
    const beneficiary = engine.createBeneficiary(engine.defaultBeneficiary())
    const payment = await engine.createPayment({
      quote_id: quote.id,
      beneficiary_id: beneficiary.id,
    })
    await engine.advancePayment(payment.id)
    await engine.advancePayment(payment.id)
    await engine.advancePayment(payment.id)
    expect(engine.payments.get(payment.id)?.status).toBe('completed')
    expect(engine.deliveries.map((item) => item.event_type)).toEqual([
      'payment.completed',
      'payment.processing',
      'payment.pending_compliance',
      'payment.created',
    ])
    expect(engine.deliveries[0]?.signature_header).toMatch(/^t=\d+,v1=[0-9a-f]{64}$/)
    const createdEvent = engine.deliveries.find(
      (item) => item.event_type === 'payment.created',
    )
    expect(
      (createdEvent?.payload.data as { object: { status: string } }).object.status,
    ).toBe('created')
  })
})
