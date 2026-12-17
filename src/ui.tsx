import { ReactNode } from 'react'
import {
  Image as Picture,
  ChevronRight,
  ArrowLeft,
  AlertCircle,
  ShoppingBag,
  RefreshCw,
} from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { RecordData, imgUrl, statusText, money } from './data'
export function Heading({
  title,
  subtitle,
  children,
  back = false,
}: {
  title: string
  subtitle?: string
  children?: ReactNode
  back?: boolean
}) {
  const nav = useNavigate()
  return (
    <div className="heading">
      <div>
        {back && (
          <button className="back" onClick={() => nav(-1)}>
            <ArrowLeft size={17} /> ย้อนกลับ
          </button>
        )}
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {children && <div className="heading-actions">{children}</div>}
    </div>
  )
}
export function Section({
  title,
  to,
  children,
}: {
  title: string
  to?: string
  children?: ReactNode
}) {
  return (
    <div className="section-title">
      <h2>{title}</h2>
      {to && (
        <Link to={to}>
          ดูทั้งหมด <ChevronRight size={16} />
        </Link>
      )}
      {children}
    </div>
  )
}
export function Media({ item, wide = false }: { item: RecordData; wide?: boolean }) {
  const source = imgUrl(item)
  return (
    <div className={'media ' + (item.tone || 'pink') + (wide ? ' wide' : '')}>
      {source ? (
        <img
          src={source}
          alt={item.menu_name || item.rest_name || 'ภาพประกอบ'}
          onError={(e) => {
            e.currentTarget.style.display = 'none'
          }}
        />
      ) : item.emoji ? (
        <span className="food-emoji">{item.emoji}</span>
      ) : (
        <Picture size={35} />
      )}
    </div>
  )
}
export function Status({ value }: { value: any }) {
  return (
    <span
      className={
        'status ' +
        (['Completed', 'COMPLETED', 'CONFIRMED', 'DELIVERED', 'PAID', 'ONLINE'].includes(value)
          ? 'green'
          : ['Cancel', 'CANCELLED', 'REJECTED', 'OFFLINE'].includes(value)
            ? 'gray'
            : '')
      }
    >
      {statusText[value] || value || '—'}
    </span>
  )
}
export function Empty({
  title = 'ยังไม่มีรายการ',
  description,
  children,
}: {
  title?: string
  description?: string
  children?: ReactNode
}) {
  return (
    <div className="empty panel">
      <ShoppingBag size={35} />
      <h3>{title}</h3>
      {description && <p>{description}</p>}
      {children}
    </div>
  )
}
export function Load({
  loading,
  error,
  reload,
}: {
  loading?: boolean
  error?: string
  reload?: () => void
}) {
  return loading ? (
    <div className="notice">กำลังโหลดข้อมูล…</div>
  ) : error ? (
    <div className="notice error">
      <AlertCircle size={18} />
      <span>{error}</span>
      {reload && (
        <button className="secondary" onClick={reload}>
          <RefreshCw size={14} /> ลองอีกครั้ง
        </button>
      )}
    </div>
  ) : null
}
export function MoneyLine({
  label,
  value,
  total = false,
}: {
  label: string
  value: any
  total?: boolean
}) {
  return (
    <div className={'money-line ' + (total ? 'total' : '')}>
      <span>{label}</span>
      <b>{money(value)}</b>
    </div>
  )
}
export function Modal({
  title,
  children,
  onClose,
}: {
  title: string
  children: ReactNode
  onClose: () => void
}) {
  return (
    <div
      className="overlay"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <section className="modal">
        <header>
          <h2>{title}</h2>
          <button className="icon-button" onClick={onClose} aria-label="ปิด">
            ×
          </button>
        </header>
        {children}
      </section>
    </div>
  )
}
export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
    </label>
  )
}
export const formData = (e: React.FormEvent<HTMLFormElement>) =>
  Object.fromEntries(new FormData(e.currentTarget).entries())
