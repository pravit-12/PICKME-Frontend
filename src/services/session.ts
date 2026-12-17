/**
 * Session data stays in this browser tab only. The API must enforce permissions
 * on every request; these client-side checks are for navigation/UX.
 */
export const SESSION_EXPIRED = 'delivery:session-expired'
const TOKEN_KEY = 'delivery:access-token'
const USER_KEY = 'delivery:account'

export type ApiRole = 'CUSTOMER' | 'PARTNER' | 'RESTAURANT' | 'RIDER' | 'ADMIN'
export interface ApiAccount {
  id: number
  role: ApiRole
  email?: string
  username?: string
  firstname?: string
  lastname?: string
  phone?: string
  gender?: string
}

export function parseAccount(value: unknown): ApiAccount {
  if (!value || typeof value !== 'object') throw new Error('API ไม่ส่งข้อมูลบัญชี')
  const user = value as Record<string, unknown>
  const role = user.role
  if (
    !Number.isInteger(user.id) ||
    Number(user.id) <= 0 ||
    !['CUSTOMER', 'PARTNER', 'RESTAURANT', 'RIDER', 'ADMIN'].includes(String(role))
  ) {
    throw new Error('ข้อมูลบัญชีหรือบทบาทจาก API ไม่ถูกต้อง')
  }
  return {
    id: Number(user.id),
    role: role as ApiRole,
    email: typeof user.email === 'string' ? user.email : undefined,
    username: typeof user.username === 'string' ? user.username : undefined,
    firstname: typeof user.firstname === 'string' ? user.firstname : undefined,
    lastname: typeof user.lastname === 'string' ? user.lastname : undefined,
    phone: typeof user.phone === 'string' ? user.phone : undefined,
    gender: typeof user.gender === 'string' ? user.gender : undefined,
  }
}

export function token() {
  return sessionStorage.getItem(TOKEN_KEY)
}

export function sessionUser(): ApiAccount | null {
  try {
    if (!token()) return null
    return parseAccount(JSON.parse(sessionStorage.getItem(USER_KEY) || 'null'))
  } catch {
    clearSession()
    return null
  }
}

export function saveSession(accessToken: string, user: unknown) {
  const account = parseAccount(user)
  if (typeof accessToken !== 'string' || !accessToken.trim())
    throw new Error('API ไม่ส่ง access token')
  sessionStorage.setItem(TOKEN_KEY, accessToken)
  sessionStorage.setItem(USER_KEY, JSON.stringify(account))
  return account
}

export function updateAccount(user: unknown) {
  const account = parseAccount(user)
  if (!token()) throw new Error('กรุณาเข้าสู่ระบบอีกครั้ง')
  sessionStorage.setItem(USER_KEY, JSON.stringify(account))
  return account
}

export function clearSession() {
  sessionStorage.removeItem(TOKEN_KEY)
  sessionStorage.removeItem(USER_KEY)
  // Remove session keys from the original starter/version 2 on this origin.
  localStorage.removeItem('delivery_token')
  localStorage.removeItem('delivery_user')
}

export function expireSession() {
  clearSession()
  window.dispatchEvent(new Event(SESSION_EXPIRED))
}

export function demoEnabled() {
  return import.meta.env.DEV && import.meta.env.VITE_ENABLE_DEMO === 'true'
}
