import { Link } from 'react-router-dom'

export const APP_NAME = 'PICKME'
export const APP_TAGLINE = 'DELIVERY • PICKUP • RESERVATION'
export const LOGO_URL = '/brand/pickme-logo.webp'

/**
 * The original user-provided artwork stays unchanged in public/brand.
 * CSS frames the mascot in small navigation areas and hides the black
 * side margins on the full logo. The complete logo is on the login page.
 */
export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <Link to="/" className={compact ? 'brand brand-compact' : 'brand'} aria-label="PICKME หน้าหลัก">
      <span className="logo-mark" aria-hidden="true">
        <img src={LOGO_URL} alt="" width="960" height="755" />
      </span>
      <span className="brand-wordmark">
        <b>{APP_NAME}</b>
        {!compact && <small>{APP_TAGLINE}</small>}
      </span>
    </Link>
  )
}

export function FullLogo() {
  return (
    <div className="auth-logo-frame">
      <img src={LOGO_URL} alt={APP_NAME + ' — ' + APP_TAGLINE} width="960" height="755" />
    </div>
  )
}
