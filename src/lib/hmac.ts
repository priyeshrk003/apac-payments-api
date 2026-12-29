const encoder = new TextEncoder()

export const SIGNATURE_HEADER = 'Meridian-Signature'
export const DEFAULT_TOLERANCE_SECONDS = 300

export type SignatureParts = {
  timestamp: number
  signature: string
}

function bytesToHex(bytes: ArrayBuffer): string {
  return [...new Uint8Array(bytes)]
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('')
}

function timingSafeEqual(left: string, right: string): boolean {
  if (left.length !== right.length) {
    return false
  }
  let mismatch = 0
  for (let index = 0; index < left.length; index += 1) {
    mismatch |= left.charCodeAt(index) ^ right.charCodeAt(index)
  }
  return mismatch === 0
}

async function hmacSha256(secret: string, payload: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  )
  const signed = await crypto.subtle.sign('HMAC', key, encoder.encode(payload))
  return bytesToHex(signed)
}

export function signedPayload(timestamp: number, body: string): string {
  return `${timestamp}.${body}`
}

export async function signWebhook(
  secret: string,
  body: string,
  timestamp: number = Math.floor(Date.now() / 1000),
): Promise<{ header: string; timestamp: number; signature: string }> {
  const signature = await hmacSha256(secret, signedPayload(timestamp, body))
  return {
    header: `t=${timestamp},v1=${signature}`,
    timestamp,
    signature,
  }
}

export function parseSignatureHeader(header: string): SignatureParts | null {
  const parts = Object.fromEntries(
    header.split(',').map((item) => {
      const [key, ...rest] = item.trim().split('=')
      return [key, rest.join('=')]
    }),
  )
  const timestamp = Number(parts.t)
  const signature = parts.v1
  if (!Number.isFinite(timestamp) || !signature) {
    return null
  }
  return { timestamp, signature }
}

export async function verifyWebhook(
  secret: string,
  body: string,
  header: string,
  options?: { nowSeconds?: number; toleranceSeconds?: number },
): Promise<boolean> {
  const parsed = parseSignatureHeader(header)
  if (!parsed) {
    return false
  }
  const now = options?.nowSeconds ?? Math.floor(Date.now() / 1000)
  const tolerance = options?.toleranceSeconds ?? DEFAULT_TOLERANCE_SECONDS
  if (Math.abs(now - parsed.timestamp) > tolerance) {
    return false
  }
  const expected = await hmacSha256(
    secret,
    signedPayload(parsed.timestamp, body),
  )
  return timingSafeEqual(expected, parsed.signature)
}
