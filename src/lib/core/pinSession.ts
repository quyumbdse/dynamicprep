const SECRET = process.env.PIN_SESSION_SECRET || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export type PinPayload = {
  role: 'owner' | 'branch_manager'
  restaurantId: string
  exp: number
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = ''
  bytes.forEach((b) => (binary += String.fromCharCode(b)))
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function fromBase64Url(str: string): string {
  const base64 = str.replace(/-/g, '+').replace(/_/g, '/')
  return atob(base64)
}

async function hmacSign(message: string): Promise<string> {
  const enc = new TextEncoder()
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(SECRET),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  )
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(message))
  return toBase64Url(new Uint8Array(sig))
}

export async function signPinToken(payload: Omit<PinPayload, 'exp'>): Promise<string> {
  const full: PinPayload = {
    ...payload,
    exp: Date.now() + 12 * 60 * 60 * 1000, // 12-hour kitchen shift
  }
  const encoded = toBase64Url(new TextEncoder().encode(JSON.stringify(full)))
  const sig = await hmacSign(encoded)
  return `${encoded}.${sig}`
}

export async function verifyPinToken(token: string | undefined): Promise<PinPayload | null> {
  if (!token || !token.includes('.')) return null
  const [encoded, sig] = token.split('.')
  const expectedSig = await hmacSign(encoded)

  if (sig !== expectedSig) return null

  try {
    const parsed = JSON.parse(fromBase64Url(encoded)) as PinPayload
    if (Date.now() > parsed.exp) return null
    return parsed
  } catch {
    return null
  }
}
