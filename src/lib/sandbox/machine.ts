export type QuoteStatus = 'active' | 'expired' | 'used'

export type PaymentStatus =
  | 'created'
  | 'pending_compliance'
  | 'processing'
  | 'completed'
  | 'failed'
  | 'cancelled'
  | 'returned'

export type FailureMode = 'none' | 'compliance_hold' | 'returned'

export const TERMINAL_PAYMENT_STATUSES: readonly PaymentStatus[] = [
  'completed',
  'failed',
  'cancelled',
  'returned',
]

export function isTerminalPaymentStatus(status: PaymentStatus): boolean {
  return TERMINAL_PAYMENT_STATUSES.includes(status)
}

export function canCancelPayment(status: PaymentStatus): boolean {
  return status === 'created' || status === 'pending_compliance'
}

export function quoteStatusAt(
  status: QuoteStatus,
  expiresAtMs: number,
  nowMs: number,
): QuoteStatus {
  if (status === 'used') {
    return 'used'
  }
  if (status === 'expired' || nowMs >= expiresAtMs) {
    return 'expired'
  }
  return 'active'
}

export function markQuoteUsed(status: QuoteStatus): QuoteStatus {
  if (status !== 'active') {
    throw new Error(`Quote cannot be used from status ${status}`)
  }
  return 'used'
}

export function nextPaymentStatus(
  status: PaymentStatus,
  failureMode: FailureMode,
): PaymentStatus {
  if (isTerminalPaymentStatus(status)) {
    return status
  }

  switch (status) {
    case 'created':
      return 'pending_compliance'
    case 'pending_compliance':
      if (failureMode === 'compliance_hold') {
        return 'pending_compliance'
      }
      return 'processing'
    case 'processing':
      if (failureMode === 'returned') {
        return 'returned'
      }
      return 'completed'
    default:
      return status
  }
}

export function cancelPayment(status: PaymentStatus): PaymentStatus {
  if (!canCancelPayment(status)) {
    throw new Error(`Payment in status ${status} cannot be cancelled`)
  }
  return 'cancelled'
}

export function failHeldPayment(status: PaymentStatus): PaymentStatus {
  if (status !== 'pending_compliance') {
    throw new Error(`Only a held payment can fail compliance`)
  }
  return 'failed'
}

export function paymentEventType(status: PaymentStatus): string {
  return `payment.${status}`
}

export function happyPathStatuses(): PaymentStatus[] {
  return ['created', 'pending_compliance', 'processing', 'completed']
}
