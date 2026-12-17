import { request } from './api'

/** The Google credential is only proof for the backend; it is NOT a PICKME session. */
export interface GoogleChallenge {
  challengeId: string
  nonce: string
}
export interface GoogleIdentity {
  initialize(options: {
    client_id: string
    nonce: string
    callback: (response: { credential?: string }) => void
    auto_select: boolean
    ux_mode: 'popup'
  }): void
  renderButton(
    container: HTMLElement,
    options: {
      theme: 'outline'
      size: 'large'
      text: 'continue_with'
      shape: 'rectangular'
      locale: string
      width: number
    },
  ): void
}
export function googleIdentity(): GoogleIdentity | undefined {
  return (window as Window & { google?: { accounts?: { id?: GoogleIdentity } } }).google?.accounts
    ?.id
}

let loading: Promise<GoogleIdentity> | undefined
export function loadGoogleIdentity(): Promise<GoogleIdentity> {
  const existing = googleIdentity()
  if (existing) return Promise.resolve(existing)
  if (loading) return loading
  loading = new Promise<GoogleIdentity>((resolve, reject) => {
    const script = document.createElement('script')
    const timer = window.setTimeout(() => fail(), 15000)
    function fail() {
      clearTimeout(timer)
      script.remove()
      reject(new Error('ไม่สามารถโหลด Google Sign-In ได้ กรุณาลองใหม่'))
    }
    script.src = 'https://accounts.google.com/gsi/client'
    script.async = true
    script.onload = () => {
      const sdk = googleIdentity()
      if (!sdk) return fail()
      clearTimeout(timer)
      resolve(sdk)
    }
    script.onerror = fail
    document.head.append(script)
  }).catch((error) => {
    loading = undefined
    throw error
  })
  return loading
}

export async function getGoogleChallenge(signal: AbortSignal): Promise<GoogleChallenge> {
  const data = await request<GoogleChallenge>('POST', '/login/google/challenge', {}, signal)
  if (
    typeof data?.challengeId !== 'string' ||
    !data.challengeId.trim() ||
    typeof data?.nonce !== 'string' ||
    !data.nonce.trim()
  ) {
    throw new Error('API Google Login ยังไม่ได้ส่ง challenge ที่ถูกต้อง')
  }
  return data
}

export function exchangeGoogleCredential(
  credential: string,
  challengeId: string,
  signal: AbortSignal,
) {
  if (!credential.trim() || !challengeId.trim()) throw new Error('ข้อมูลยืนยันตัวตน Google ไม่ครบถ้วน')
  return request<{ token: string; payload: unknown }>(
    'POST',
    '/login/google',
    { credential, challengeId },
    signal,
  )
}

export function googleLoginConfig() {
  const clientId = (import.meta.env.VITE_GOOGLE_CLIENT_ID || '').trim()
  return { clientId, enabled: import.meta.env.VITE_ENABLE_GOOGLE_LOGIN === 'true' && !!clientId }
}
