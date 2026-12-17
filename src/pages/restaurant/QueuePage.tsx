import { CalendarDays } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useList, useStore } from '../../store'
import { Heading, Load, Section, Status } from '../../ui'

export function QueuePage() {
  const s = useStore(),
    r = useList('/restaurant/orders', 'orders')
  const [called, setCalled] = useState<number | null>(null)
  const list = (s.demo ? s.data.orders.filter((o) => o.rest_id === 1) : r.items).filter(
    (o) =>
      o.order_type === 'PICKUP' && ['Not Process', 'Preparing', 'Ready'].includes(o.order_status),
  )
  const ready = list.filter((o) => o.order_status === 'Ready').sort((a, b) => a.id - b.id)
  const current = ready.find((o) => o.id === called) || ready[0]
  function complete() {
    if (!current) return
    if (!s.demo) {
      s.toast('รอ API ยืนยันการรับอาหารหน้าร้าน')
      return
    }
    s.setData((d) => ({
      ...d,
      orders: d.orders.map((o) => (o.id === current.id ? { ...o, order_status: 'Completed' } : o)),
    }))
    setCalled(null)
    s.toast('ยืนยันการรับอาหารแล้ว')
  }
  return (
    <>
      <Heading title="จัดการคิวรับอาหาร" subtitle="ติดตามคิวที่ลูกค้าจะมารับที่ร้าน">
        <Link to="/reservations" className="secondary">
          <CalendarDays size={17} /> การจองโต๊ะ
        </Link>
      </Heading>
      <Load {...r} />
      {!s.demo && <div className="notice">เรียกคิวและยืนยันรับอาหารจริงต้องมี API ตรวจสอบ QR เพิ่มเติม</div>}
      <div className="split">
        <section className="panel queue-now">
          <h2>คิวพร้อมรับอาหาร</h2>
          <strong>{current?.order_number || '—'}</strong>
          <p>พร้อมรับ {ready.length} คิว</p>
          <button className="primary full" disabled={!current || !s.demo} onClick={complete}>
            ยืนยันลูกค้ารับอาหารแล้ว
          </button>
          <button
            className="secondary full"
            disabled={ready.length < 2}
            onClick={() => {
              const i = ready.findIndex((o) => o.id === current?.id)
              setCalled(ready[(i + 1) % ready.length].id)
            }}
          >
            เรียกคิวถัดไป
          </button>
        </section>
        <section className="panel">
          <Section title="คิวทั้งหมด" />
          {list.map((o) => (
            <div className="money-line" key={o.id}>
              <Link to={'/orders/' + o.id}>#{o.order_number}</Link>
              <Status value={o.order_status} />
              {o.order_status === 'Ready' && (
                <button className="secondary" onClick={() => setCalled(o.id)}>
                  เลือกคิว
                </button>
              )}
            </div>
          ))}
          {!list.length && <p>ยังไม่มีคิวรับอาหาร</p>}
        </section>
      </div>
    </>
  )
}
