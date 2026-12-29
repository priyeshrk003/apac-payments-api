import { describe, expect, it } from 'vitest'
import {
  parseSignatureHeader,
  signWebhook,
  verifyWebhook,
} from '../src/lib/hmac'

const secret = 'whsec_sandbox_7c1e9a2b4d6f'
const body = JSON.stringify({
  id: 'evt_01J8K7EE55FF66GG77HH88II',
  type: 'payment.completed',
})

describe('timestamped HMAC-SHA256 webhook signatures', () => {
  it('signs a payload and verifies the matching header', async () => {
    const signed = await signWebhook(secret, body, 1_798_528_800)
    expect(signed.header).toBe(`t=1798528800,v1=${signed.signature}`)
    expect(parseSignatureHeader(signed.header)).toEqual({
      timestamp: 1_798_528_800,
      signature: signed.signature,
    })
    await expect(
      verifyWebhook(secret, body, signed.header, { nowSeconds: 1_798_528_800 }),
    ).resolves.toBe(true)
  })

  it('rejects a tampered body', async () => {
    const signed = await signWebhook(secret, body, 1_798_528_800)
    await expect(
      verifyWebhook(secret, `${body} `, signed.header, {
        nowSeconds: 1_798_528_800,
      }),
    ).resolves.toBe(false)
  })

  it('rejects a signature outside the timestamp tolerance', async () => {
    const signed = await signWebhook(secret, body, 1_798_528_800)
    await expect(
      verifyWebhook(secret, body, signed.header, {
        nowSeconds: 1_798_528_800 + 301,
        toleranceSeconds: 300,
      }),
    ).resolves.toBe(false)
  })

  it('rejects a malformed header', async () => {
    await expect(verifyWebhook(secret, body, 'v1=deadbeef')).resolves.toBe(false)
  })
})
