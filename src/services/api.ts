import axios, { AxiosError } from 'axios'
import { clearSession, expireSession, saveSession, token } from './session'

export const api = axios.create({
  baseURL: (import.meta.env.VITE_API_URL || 'http://localhost:3000/api').replace(/\/+$/, ''),
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config) => {
  const accessToken = token()
  if (accessToken && !config.headers.Authorization) {
    config.headers.Authorization = 'Bearer ' + accessToken
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401 && token()) {
      expireSession()
    }
    return Promise.reject(error)
  },
)

export async function login(identifier: string, password: string) {
  const { data } = await api.post('/login', {
    email: identifier.trim(),
    username: identifier.trim(),
    password,
  })
  return saveSession(data.token, data.payload)
}

// Generic transport to current team-owned Express endpoints. All mutations
// remain disabled when their upstream contracts are not ready.
export async function request<T = any>(
  method: string,
  path: string,
  data?: unknown,
  signal?: AbortSignal,
): Promise<T> {
  return (await api.request<T>({ method, url: path, data, signal })).data
}

export function errorText(e: unknown): string {
  if (axios.isAxiosError(e)) {
    if (e.code === 'ECONNABORTED') return 'API ใช้เวลาตอบกลับนานเกินไป กรุณาลองอีกครั้ง'
    if (!e.response) return 'ไม่สามารถเชื่อมต่อ Backend ได้ ตรวจสอบ VITE_API_URL และเปิด Server'
    if (e.response.status === 401) return 'เซสชันหมดอายุ กรุณาเข้าสู่ระบบใหม่'
    if (e.response.status === 403) return 'บัญชีไม่มีสิทธิ์ใช้ฟังก์ชันนี้'
    if (e.response.status >= 500) return 'Server ไม่สามารถดำเนินการได้ กรุณาแจ้งทีม Backend'
    return typeof e.response.data?.message === 'string' ? e.response.data.message : 'คำขอไม่สำเร็จ'
  }
  return e instanceof Error ? e.message : 'เกิดข้อผิดพลาด'
}

export function logout() {
  const accessToken = token()
  clearSession()
  // Logout locally even when the API is offline. The server remains the source
  // of truth for token revocation.
  if (accessToken)
    void api
      .post(
        '/logout',
        {},
        {
          headers: { Authorization: 'Bearer ' + accessToken },
        },
      )
      .catch(() => undefined)
}
