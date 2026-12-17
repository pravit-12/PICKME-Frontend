import { useEffect, useRef, useState } from 'react'
import { errorText } from '../services/api'
import { getGoogleChallenge, googleLoginConfig, loadGoogleIdentity } from '../services/google'

type Props = {
  disabled: boolean
  onCredential: (credential: string, challengeId: string, signal: AbortSignal) => Promise<void>
}

export function GoogleSignIn({ disabled, onCredential }: Props) {
  const { enabled, clientId } = googleLoginConfig()
  const container = useRef<HTMLDivElement>(null)
  const callback = useRef(onCredential)
  const busy = useRef(disabled)
  callback.current = onCredential
  busy.current = disabled
  const [attempt, setAttempt] = useState(0)
  const [status, setStatus] = useState<'loading' | 'ready' | 'submitting' | 'error'>('loading')
  const [error, setError] = useState('')

  useEffect(() => {
    if (!enabled) return
    const controller = new AbortController()
    const element = container.current
    if (!element) return
    let consumed = false
    setStatus('loading')
    setError('')
    async function initialize() {
      try {
        const sdk = await loadGoogleIdentity()
        if (controller.signal.aborted) return
        const challenge = await getGoogleChallenge(controller.signal)
        if (controller.signal.aborted || !element) return
        sdk.initialize({
          client_id: clientId,
          nonce: challenge.nonce,
          auto_select: false,
          ux_mode: 'popup',
          callback: async ({ credential }) => {
            if (controller.signal.aborted || consumed || busy.current) return
            consumed = true
            setStatus('submitting')
            try {
              if (!credential) throw new Error('Google ไม่ได้ส่งข้อมูลยืนยันตัวตน กรุณาลองใหม่')
              await callback.current(credential, challenge.challengeId, controller.signal)
            } catch (err) {
              if (controller.signal.aborted) return
              setError(errorText(err))
              setStatus('error')
            }
          },
        })
        // Render the official Google button, rather than imitating its sign-in interface.
        element.replaceChildren()
        sdk.renderButton(element, {
          theme: 'outline',
          size: 'large',
          text: 'continue_with',
          shape: 'rectangular',
          locale: 'th',
          width: Math.min(400, Math.floor(element.parentElement?.clientWidth || 300)),
        })
        setStatus('ready')
      } catch (err) {
        if (controller.signal.aborted) return
        setError(errorText(err))
        setStatus('error')
      }
    }
    void initialize()
    return () => {
      controller.abort()
      element?.replaceChildren()
    }
  }, [enabled, clientId, attempt])

  return (
    <section className="google-login" aria-label="เข้าสู่ระบบด้วย Google">
      <div className="auth-divider">
        <span>หรือ</span>
      </div>
      {!enabled ? (
        <>
          <button type="button" className="secondary full google-placeholder" disabled>
            เข้าสู่ระบบด้วย Google
          </button>
          <small className="muted">Google Login ยังไม่เปิดใช้งาน</small>
        </>
      ) : (
        <>
          <div
            className="google-button-frame"
            hidden={status === 'error' || status === 'submitting' || disabled}
            ref={container}
          />
          {status === 'loading' && (
            <p role="status" className="muted">
              กำลังโหลด Google Login…
            </p>
          )}
          {status === 'submitting' && (
            <p role="status" className="muted">
              กำลังยืนยันบัญชี Google…
            </p>
          )}
          {status === 'ready' && disabled && <p className="muted">กรุณารอให้การเข้าสู่ระบบเสร็จสิ้น</p>}
          {status === 'error' && (
            <>
              <div role="alert" className="notice error">
                {error}
              </div>
              <button
                type="button"
                className="secondary full"
                disabled={disabled}
                onClick={() => setAttempt((n) => n + 1)}
              >
                ลองเข้าสู่ระบบด้วย Google อีกครั้ง
              </button>
            </>
          )}
        </>
      )}
    </section>
  )
}
