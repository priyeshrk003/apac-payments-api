import { signWebhook } from '../hmac'
import {
  type BeneficiaryAccount,
  SAMPLE_ACCOUNTS,
  validateAccount,
} from '../rails'
import {
  cancelPayment,
  failHeldPayment,
  markQuoteUsed,
  nextPaymentStatus,
  paymentEventType,
  quoteStatusAt,
  type FailureMode,
  type PaymentStatus,
  type QuoteStatus,
} from './machine'

export const QUOTE_LOCK_MS = 30_000
export const SANDBOX_CLIENT_ID = 'mrd_test_harbourline'
export const SANDBOX_CLIENT_SECRET = 'mrd_secret_sandbox_only'
export const SANDBOX_WEBHOOK_SECRET = 'whsec_sandbox_7c1e9a2b4d6f'

const FX_RATES: Record<string, number> = {
  'AUD:SGD': 0.87245,
  'AUD:HKD': 5.142,
  'AUD:INR': 55.18,
  'AUD:NZD': 1.0912,
  'SGD:AUD': 1.1462,
  'SGD:HKD': 5.893,
  'SGD:INR': 63.24,
  'HKD:SGD': 0.1697,
  'INR:SGD': 0.01581,
  'NZD:AUD': 0.9164,
}

export type TokenResponse = {
  access_token: string
  token_type: 'Bearer'
  expires_in: number
  scope: string
}

export type Quote = {
  id: string
  object: 'quote'
  source_currency: string
  destination_currency: string
  source_amount: string
  destination_amount: string
  rate: string
  fee: { amount: string; currency: string }
  status: QuoteStatus
  expires_at: string
  created_at: string
}

export type Beneficiary = {
  id: string
  object: 'beneficiary'
  name: string
  country: string
  account: BeneficiaryAccount
  created_at: string
  updated_at: string
}

export type Payment = {
  id: string
  object: 'payment'
  quote_id: string
  beneficiary_id: string
  status: PaymentStatus
  source_currency: string
  destination_currency: string
  source_amount: string
  destination_amount: string
  fee: { amount: string; currency: string }
  reference: string | null
  failure_code: string | null
  created_at: string
  updated_at: string
}

export type WebhookDelivery = {
  id: string
  event_type: string
  timestamp: string
  payload: Record<string, unknown>
  signature_header: string
  body: string
}

export type Problem = {
  type: string
  title: string
  status: number
  detail: string
  code: string
  request_id: string
  errors: { field: string; message: string; code: string }[]
}

function nowIso(nowMs: number): string {
  return new Date(nowMs).toISOString().replace(/\.\d{3}Z$/, 'Z')
}

function money(value: number): string {
  return value.toFixed(2)
}

function id(prefix: string): string {
  const alphabet = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'
  let body = ''
  const bytes = crypto.getRandomValues(new Uint8Array(24))
  for (const byte of bytes) {
    body += alphabet[byte % alphabet.length]
  }
  return `${prefix}_${body}`
}

function problem(
  status: number,
  code: string,
  title: string,
  detail: string,
  errors: Problem['errors'] = [],
): Problem {
  return {
    type: `https://meridianpay.example/problems/${code.replaceAll('_', '-')}`,
    title,
    status,
    detail,
    code,
    request_id: id('req'),
    errors,
  }
}

export class SandboxEngine {
  failureMode: FailureMode = 'none'
  token: TokenResponse | null = null
  quotes = new Map<string, Quote>()
  beneficiaries = new Map<string, Beneficiary>()
  payments = new Map<string, Payment>()
  deliveries: WebhookDelivery[] = []
  webhookSecret = SANDBOX_WEBHOOK_SECRET

  issueToken(
    clientId: string,
    clientSecret: string,
    scope = 'quotes:write payments:read payments:write beneficiaries:write webhooks:manage',
  ): TokenResponse {
    if (clientId !== SANDBOX_CLIENT_ID || clientSecret !== SANDBOX_CLIENT_SECRET) {
      throw problem(401, 'unauthorized', 'Unauthorized', 'Client authentication failed.')
    }
    this.token = {
      access_token: `mrd_at_sandbox_${id('tok').slice(4, 16).toLowerCase()}`,
      token_type: 'Bearer',
      expires_in: 3600,
      scope,
    }
    return this.token
  }

  createQuote(
    input: {
      source_currency: string
      destination_currency: string
      source_amount: string
    },
    nowMs = Date.now(),
  ): Quote {
    this.requireToken()
    const pair = `${input.source_currency}:${input.destination_currency}`
    const rate = FX_RATES[pair]
    if (!rate) {
      throw problem(
        422,
        'validation_error',
        'Validation error',
        `Corridor ${pair} is not enabled in the sandbox.`,
        [
          {
            field: 'destination_currency',
            message: 'Unsupported corridor.',
            code: 'unsupported_corridor',
          },
        ],
      )
    }
    const sourceAmount = Number(input.source_amount)
    if (!Number.isFinite(sourceAmount) || sourceAmount <= 0) {
      throw problem(422, 'validation_error', 'Validation error', 'source_amount must be positive.')
    }
    const feeAmount = Math.max(1.5, sourceAmount * 0.0045)
    const destinationAmount = sourceAmount * rate
    const quote: Quote = {
      id: id('qt'),
      object: 'quote',
      source_currency: input.source_currency,
      destination_currency: input.destination_currency,
      source_amount: money(sourceAmount),
      destination_amount: money(destinationAmount),
      rate: rate.toFixed(6),
      fee: { amount: money(feeAmount), currency: input.source_currency },
      status: 'active',
      expires_at: nowIso(nowMs + QUOTE_LOCK_MS),
      created_at: nowIso(nowMs),
    }
    this.quotes.set(quote.id, quote)
    return quote
  }

  refreshQuote(quoteId: string, nowMs = Date.now()): Quote {
    const quote = this.quotes.get(quoteId)
    if (!quote) {
      throw problem(404, 'not_found', 'Not found', `No quote exists with id ${quoteId}.`)
    }
    const next = quoteStatusAt(quote.status, Date.parse(quote.expires_at), nowMs)
    if (next !== quote.status) {
      quote.status = next
    }
    return quote
  }

  createBeneficiary(input: {
    name: string
    country: string
    account: BeneficiaryAccount
  }): Beneficiary {
    this.requireToken()
    const issues = validateAccount(input.account)
    if (issues.length > 0) {
      throw problem(
        422,
        'validation_error',
        'Validation error',
        'One or more fields failed validation.',
        issues.map((issue) => ({ ...issue, code: 'invalid_format' })),
      )
    }
    const stamp = nowIso(Date.now())
    const beneficiary: Beneficiary = {
      id: id('ben'),
      object: 'beneficiary',
      name: input.name,
      country: input.country,
      account: input.account,
      created_at: stamp,
      updated_at: stamp,
    }
    this.beneficiaries.set(beneficiary.id, beneficiary)
    return beneficiary
  }

  async createPayment(
    input: { quote_id: string; beneficiary_id: string; reference?: string },
    nowMs = Date.now(),
  ): Promise<Payment> {
    this.requireToken()
    const quote = this.refreshQuote(input.quote_id, nowMs)
    if (quote.status === 'expired') {
      throw problem(
        409,
        'quote_expired',
        'Quote expired',
        `Quote ${quote.id} expired at ${quote.expires_at}.`,
      )
    }
    if (quote.status === 'used') {
      throw problem(
        409,
        'quote_used',
        'Quote already used',
        `Quote ${quote.id} has already been used.`,
      )
    }
    const beneficiary = this.beneficiaries.get(input.beneficiary_id)
    if (!beneficiary) {
      throw problem(
        404,
        'not_found',
        'Not found',
        `No beneficiary exists with id ${input.beneficiary_id}.`,
      )
    }
    quote.status = markQuoteUsed(quote.status)
    const stamp = nowIso(nowMs)
    const payment: Payment = {
      id: id('pay'),
      object: 'payment',
      quote_id: quote.id,
      beneficiary_id: beneficiary.id,
      status: 'created',
      source_currency: quote.source_currency,
      destination_currency: quote.destination_currency,
      source_amount: quote.source_amount,
      destination_amount: quote.destination_amount,
      fee: quote.fee,
      reference: input.reference ?? null,
      failure_code: null,
      created_at: stamp,
      updated_at: stamp,
    }
    this.payments.set(payment.id, payment)
    await this.recordEvent(paymentEventType(payment.status), payment)
    return payment
  }

  async advancePayment(paymentId: string, nowMs = Date.now()): Promise<Payment> {
    const payment = this.requirePayment(paymentId)
    const next = nextPaymentStatus(payment.status, this.failureMode)
    if (next === payment.status) {
      if (this.failureMode === 'compliance_hold' && payment.status === 'pending_compliance') {
        payment.failure_code = 'compliance_hold'
        payment.updated_at = nowIso(nowMs)
      }
      return payment
    }
    payment.status = next
    payment.updated_at = nowIso(nowMs)
    if (next === 'returned') {
      payment.failure_code = 'rail_returned'
    }
    await this.recordEvent(paymentEventType(payment.status), payment)
    return payment
  }

  async cancel(paymentId: string, nowMs = Date.now()): Promise<Payment> {
    const payment = this.requirePayment(paymentId)
    try {
      payment.status = cancelPayment(payment.status)
    } catch {
      throw problem(
        409,
        'payment_not_cancellable',
        'Payment cannot be cancelled',
        `Payment ${payment.id} is ${payment.status}.`,
      )
    }
    payment.updated_at = nowIso(nowMs)
    await this.recordEvent(paymentEventType(payment.status), payment)
    return payment
  }

  async failCompliance(paymentId: string, nowMs = Date.now()): Promise<Payment> {
    const payment = this.requirePayment(paymentId)
    payment.status = failHeldPayment(payment.status)
    payment.failure_code = 'compliance_hold'
    payment.updated_at = nowIso(nowMs)
    await this.recordEvent(paymentEventType(payment.status), payment)
    return payment
  }

  defaultBeneficiary(rail: keyof typeof SAMPLE_ACCOUNTS = 'sg_paynow'): {
    name: string
    country: string
    account: BeneficiaryAccount
  } {
    const names: Record<string, { name: string; country: string }> = {
      au_npp: { name: 'Harbourline Trading Pty Ltd', country: 'AU' },
      au_payid: { name: 'Harbourline Trading Pty Ltd', country: 'AU' },
      sg_paynow: { name: 'Lotus Circuit Pte Ltd', country: 'SG' },
      hk_fps: { name: 'Victoria Quay Limited', country: 'HK' },
      in_upi: { name: 'Deccan Ledger Private Limited', country: 'IN' },
      nz_becs: { name: 'Kauri Freight Limited', country: 'NZ' },
    }
    return { ...names[rail], account: SAMPLE_ACCOUNTS[rail] }
  }

  private requireToken(): void {
    if (!this.token) {
      throw problem(401, 'unauthorized', 'Unauthorized', 'Issue a sandbox token first.')
    }
  }

  private requirePayment(paymentId: string): Payment {
    const payment = this.payments.get(paymentId)
    if (!payment) {
      throw problem(404, 'not_found', 'Not found', `No payment exists with id ${paymentId}.`)
    }
    return payment
  }

  private async recordEvent(eventType: string, payment: Payment): Promise<void> {
    const created = Math.floor(Date.now() / 1000)
    const payload = {
      id: id('evt'),
      object: 'event',
      type: eventType,
      created,
      data: {
        object: {
          ...payment,
          fee: { ...payment.fee },
        },
      },
    }
    const body = JSON.stringify(payload)
    const signed = await signWebhook(this.webhookSecret, body, created)
    this.deliveries.unshift({
      id: payload.id,
      event_type: eventType,
      timestamp: new Date(created * 1000).toISOString(),
      payload,
      signature_header: signed.header,
      body,
    })
  }
}

export function isProblem(value: unknown): value is Problem {
  return Boolean(
    value &&
      typeof value === 'object' &&
      'code' in value &&
      'status' in value &&
      'request_id' in value,
  )
}
