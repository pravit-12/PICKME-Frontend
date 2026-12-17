import { createContext, useContext, useEffect, useState, ReactNode, useCallback } from 'react'
import { DemoData, loadDemo, Role, roleFrom, RecordData, initial } from './data'
import { request, errorText, logout } from './services/api'
import {
  ApiAccount,
  demoEnabled,
  sessionUser,
  SESSION_EXPIRED,
  updateAccount,
} from './services/session'

type Context = {
  demo: boolean
  demoAvailable: boolean
  role: Role
  user: ApiAccount | null
  data: DemoData
  setData: React.Dispatch<React.SetStateAction<DemoData>>
  switchRole: (r: Role) => void
  setLogin: (u: unknown) => void
  startDemo: () => void
  signOut: () => void
  toast: (s: string) => void
  refresh: number
  mutate: (method: string, path: string, body?: unknown) => Promise<any>
}
const C = createContext<Context>(null!)
const DEMO_KEY = 'delivery:demo'

export function Store({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<ApiAccount | null>(sessionUser)
  const [demo, setDemo] = useState(
    () => demoEnabled() && sessionStorage.getItem(DEMO_KEY) === 'true' && !sessionUser(),
  )
  const [role, setRole] = useState<Role>(() => roleFrom(sessionUser()?.role || 'CUSTOMER'))
  const [data, setData] = useState<DemoData>(() => (demoEnabled() ? loadDemo() : initial))
  const [msg, setMsg] = useState('')
  const [refresh, setRefresh] = useState(0)

  useEffect(() => {
    if (demo) localStorage.setItem('delivery-demo-v2', JSON.stringify(data))
  }, [data, demo])
  useEffect(() => {
    if (!msg) return
    const t = setTimeout(() => setMsg(''), 4500)
    return () => clearTimeout(t)
  }, [msg])

  const signOut = useCallback(() => {
    logout()
    sessionStorage.removeItem(DEMO_KEY)
    setUser(null)
    setRole('customer')
    setDemo(false)
    setRefresh((v) => v + 1)
  }, [])

  useEffect(() => {
    const onExpired = () => {
      sessionStorage.removeItem(DEMO_KEY)
      setUser(null)
      setDemo(false)
      setRole('customer')
      setMsg('เซสชันหมดอายุ กรุณาเข้าสู่ระบบใหม่')
    }
    window.addEventListener(SESSION_EXPIRED, onExpired)
    return () => window.removeEventListener(SESSION_EXPIRED, onExpired)
  }, [])

  const mutate = async (method: string, path: string, body?: unknown) => {
    if (demo || !user) throw new Error('ต้องเข้าสู่ระบบจริงก่อนเรียก API')
    const result = await request(method, path, body)
    setRefresh((v) => v + 1)
    return result
  }
  const startDemo = () => {
    if (!demoEnabled()) return
    logout()
    setUser(null)
    setRole('customer')
    setDemo(true)
    sessionStorage.setItem(DEMO_KEY, 'true')
  }

  return (
    <C.Provider
      value={{
        demo,
        demoAvailable: demoEnabled(),
        user,
        role,
        data,
        setData,
        switchRole: (r) => {
          if (demo) setRole(r)
        },
        setLogin: (u) => {
          const account = updateAccount(u)
          sessionStorage.removeItem(DEMO_KEY)
          setUser(account)
          setDemo(false)
          setRole(roleFrom(account.role))
          setRefresh((v) => v + 1)
        },
        startDemo,
        signOut,
        toast: setMsg,
        refresh,
        mutate,
      }}
    >
      {children}
      {msg && (
        <div role="status" className="toast">
          {msg}
          <button onClick={() => setMsg('')} aria-label="ปิด">
            ×
          </button>
        </div>
      )}
    </C.Provider>
  )
}
export const useStore = () => useContext(C)

export function useResource(path: string | null, key?: string) {
  const { demo, user, refresh } = useStore()
  const [state, setState] = useState<{ data: any; error: string; loading: boolean }>({
    data: null,
    error: '',
    loading: false,
  })
  const [revision, setRevision] = useState(0)
  useEffect(() => {
    if (demo || !user || !path) {
      setState({ data: null, error: '', loading: false })
      return
    }
    let active = true
    const controller = new AbortController()
    setState({ data: null, error: '', loading: true })
    request('GET', path, undefined, controller.signal)
      .then((r) => {
        if (active) setState({ data: key ? r?.[key] : r, error: '', loading: false })
      })
      .catch((e) => {
        if (active) setState({ data: null, error: errorText(e), loading: false })
      })
    return () => {
      active = false
      controller.abort()
    }
  }, [path, key, demo, user?.id, refresh, revision])
  return { ...state, reload: useCallback(() => setRevision((v) => v + 1), []) }
}
export function useList(path: string | null, key?: string) {
  const r = useResource(path, key)
  const error =
    r.error ||
    (!r.loading && r.data != null && !Array.isArray(r.data)
      ? 'รูปแบบรายการจาก API ไม่ตรงตามสัญญา'
      : '')
  return { ...r, error, items: Array.isArray(r.data) ? r.data : ([] as RecordData[]) }
}
