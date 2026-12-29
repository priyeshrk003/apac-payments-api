import { describe, expect, it } from 'vitest'
import { RAIL_PATTERNS, SAMPLE_ACCOUNTS, validateAccount } from '../src/lib/rails'

describe('APAC rail regexes', () => {
  it('accepts six-digit BSBs with or without a hyphen', () => {
    expect(RAIL_PATTERNS.auBsb.test('062000')).toBe(true)
    expect(RAIL_PATTERNS.auBsb.test('062-000')).toBe(true)
    expect(RAIL_PATTERNS.auBsb.test('062-00')).toBe(false)
    expect(RAIL_PATTERNS.auBsb.test('ABC-000')).toBe(false)
  })

  it('validates PayID email, phone, ABN, and organisation ID', () => {
    expect(RAIL_PATTERNS.payIdEmail.test('treasury@harbourline.example')).toBe(true)
    expect(RAIL_PATTERNS.payIdPhone.test('+61412345678')).toBe(true)
    expect(RAIL_PATTERNS.payIdPhone.test('0412345678')).toBe(true)
    expect(RAIL_PATTERNS.payIdAbn.test('83914571673')).toBe(true)
    expect(RAIL_PATTERNS.payIdOrg.test('HARBOURLINE.PAY')).toBe(true)
    expect(RAIL_PATTERNS.payIdPhone.test('+61312345678')).toBe(false)
  })

  it('validates PayNow UEN and mobile proxies', () => {
    expect(RAIL_PATTERNS.sgUen.test('201912345A')).toBe(true)
    expect(RAIL_PATTERNS.sgUen.test('T09LL0001B')).toBe(true)
    expect(RAIL_PATTERNS.sgMobile.test('+6591234567')).toBe(true)
    expect(RAIL_PATTERNS.sgMobile.test('91234567')).toBe(false)
  })

  it('validates FPS ID, mobile, and email proxies', () => {
    expect(RAIL_PATTERNS.hkFpsId.test('1234567')).toBe(true)
    expect(RAIL_PATTERNS.hkMobile.test('+85251234567')).toBe(true)
    expect(RAIL_PATTERNS.hkEmail.test('payouts@victoriaquay.example')).toBe(true)
    expect(RAIL_PATTERNS.hkFpsId.test('123')).toBe(false)
  })

  it('validates UPI VPA and IFSC account details', () => {
    expect(RAIL_PATTERNS.inVpa.test('payouts@northstarupi')).toBe(true)
    expect(RAIL_PATTERNS.inVpa.test('payouts-northstarupi')).toBe(false)
    expect(RAIL_PATTERNS.inIfsc.test('NSTR0001234')).toBe(true)
    expect(RAIL_PATTERNS.inIfsc.test('NSTR1001234')).toBe(false)
    expect(RAIL_PATTERNS.inAccount.test('123456789012')).toBe(true)
  })

  it('validates NZ BECS account format', () => {
    expect(RAIL_PATTERNS.nzBecs.test('12-3456-0123456-00')).toBe(true)
    expect(RAIL_PATTERNS.nzBecs.test('12-3456-0123456-000')).toBe(true)
    expect(RAIL_PATTERNS.nzBecs.test('123456012345600')).toBe(false)
  })

  it('accepts every sample account used by the sandbox', () => {
    for (const account of Object.values(SAMPLE_ACCOUNTS)) {
      expect(validateAccount(account)).toEqual([])
    }
  })
})
