import { Check, ChevronRight, MapPin, RefreshCw, ShoppingBag, Star } from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { RecordData, date, money, statusText } from '../../data'
import { errorText } from '../../services/api'
import { useList, useResource, useStore } from '../../store'
import { Empty, Heading, Load, MoneyLine, Section, Status } from '../../ui'

export function OrdersPage() {
  const s = useStore(),
    r = useList(s.role === 'restaurant' ? '/restaurant/orders' : '/user/order', 'orders')
  const list = s.demo
    ? s.data.orders.filter((o) => (s.role === 'restaurant' ? o.rest_id === 1 : !o.demoSeed))
    : r.items
  const [filter, setFilter] = useState('ทั้งหมด')
  const filtered = list.filter((o) => filter === 'ทั้งหมด' || o.order_status === filter)
  return (
    <>
      <Heading
        title={s.role === 'restaurant' ? 'จัดการออเดอร์' : 'ประวัติการสั่งอาหาร'}
        subtitle="ตรวจสอบรายการและสถานะล่าสุด"
      >
        <button className="secondary" onClick={r.reload}>
          <RefreshCw size={16} /> รีเฟรช
        </button>
      </Heading>
      <div className="chips">
        {['ทั้งหมด', 'Not Process', 'Preparing', 'Ready', 'Delivering', 'Completed', 'Cancel'].map(
          (t) => (
            <button key={t} className={filter === t ? 'active' : ''} onClick={() => setFilter(t)}>
              {statusText[t] || t}
            </button>
          ),
        )}
      </div>
      <Load {...r} />
      {!filtered.length ? (
        <Empty title="ยังไม่มีออเดอร์">
          <Link className="secondary" to={s.role === 'customer' ? '/restaurants' : '/'}>
            กลับหน้าหลัก
          </Link>
        </Empty>
      ) : (
        <div className="list-stack">
          {filtered.map((o) => (
            <Link className="panel order-row" to={'/orders/' + o.id} key={o.id}>
              <div className="order-icon">
                <ShoppingBag />
              </div>
              <div className="grow">
                <b>#{o.order_number}</b>
                <p>
                  {o.restaurant?.rest_name || 'ร้านอาหาร'} · {date(o.created_at)}
                </p>
              </div>
              <Status value={o.order_status} />
              <b>{money(o.total)}</b>
              <ChevronRight size={18} />
            </Link>
          ))}
        </div>
      )}
    </>
  )
}

export function OrderDetail() {
  const { id } = useParams(),
    s = useStore(),
    r = useResource(
      s.role === 'restaurant' ? '/restaurant/orders' : '/orders/' + id,
      s.role === 'restaurant' ? 'orders' : 'order',
    )
  const o = s.demo
    ? s.data.orders.find((o) => o.id === Number(id))
    : s.role === 'restaurant'
      ? Array.isArray(r.data)
        ? r.data.find((order: RecordData) => order.id === Number(id))
        : null
      : r.data
  const [busy, setBusy] = useState(false)
  const [rating, setRating] = useState(5),
    [comment, setComment] = useState('')
  const steps = ['Not Process', 'Preparing', 'Ready', 'Delivering', 'Completed']
  async function change(status: string) {
    setBusy(true)
    try {
      if (s.demo)
        s.setData((d) => ({
          ...d,
          orders: d.orders.map((x) => (x.id === o.id ? { ...x, order_status: status } : x)),
        }))
      else await s.mutate('PUT', '/user/order/' + o.id + '/status', { status })
      s.toast('อัปเดตสถานะแล้ว')
    } catch (e) {
      s.toast(errorText(e))
    } finally {
      setBusy(false)
    }
  }
  async function review() {
    try {
      if (s.demo)
        s.setData((d) => ({
          ...d,
          orders: d.orders.map((x) => (x.id === o.id ? { ...x, review: { rating, comment } } : x)),
        }))
      else await s.mutate('POST', '/reviews', { order_id: o.id, rating, comment })
      s.toast('ส่งรีวิวแล้ว')
    } catch (e) {
      s.toast(errorText(e))
    }
  }
  return (
    <>
      <Heading back title={o ? 'ออเดอร์ #' + o.order_number : 'รายละเอียดออเดอร์'}>
        <button className="secondary" onClick={r.reload}>
          <RefreshCw size={16} /> อัปเดต
        </button>
      </Heading>
      <Load {...r} />
      {o ? (
        <div className="split">
          <div className="list-stack">
            <section className="panel">
              <div className="row-between">
                <h2>สถานะคำสั่งซื้อ</h2>
                <Status value={o.order_status} />
              </div>
              {o.order_status === 'Cancel' ? (
                <p>คำสั่งซื้อถูกยกเลิก</p>
              ) : (
                <div className="timeline">
                  {steps.map((t, i) => (
                    <div
                      key={t}
                      className={
                        'timeline-item ' + (i <= steps.indexOf(o.order_status) ? 'done' : '')
                      }
                    >
                      <span>{i < steps.indexOf(o.order_status) ? <Check size={16} /> : i + 1}</span>
                      <div>
                        <b>{statusText[t]}</b>
                        {i === steps.indexOf(o.order_status) && <small>สถานะปัจจุบัน</small>}
                      </div>
                    </div>
                  ))}
                </div>
              )}{' '}
              {s.role === 'restaurant' &&
                s.demo &&
                o.order_type === 'PICKUP' &&
                o.order_status === 'Ready' && (
                  <button className="primary full" onClick={() => change('Completed')}>
                    ยืนยันลูกค้ารับอาหารแล้ว
                  </button>
                )}
              {s.role === 'restaurant' && ['Not Process', 'Preparing'].includes(o.order_status) && (
                <button
                  className="primary full"
                  disabled={busy}
                  onClick={() => change(o.order_status === 'Not Process' ? 'Preparing' : 'Ready')}
                >
                  {o.order_status === 'Not Process' ? 'รับออเดอร์' : 'พร้อมส่ง / พร้อมรับ'}
                </button>
              )}
              {['customer', 'restaurant'].includes(s.role) && o.order_status === 'Not Process' && (
                <button
                  className="secondary full"
                  disabled={busy}
                  onClick={() => {
                    if (confirm('ยกเลิกออเดอร์นี้?')) change('Cancel')
                  }}
                >
                  ยกเลิกออเดอร์
                </button>
              )}
            </section>
            <section className="panel">
              <Section title="รายการอาหาร" />
              {(o.menu_items || []).map((i: RecordData, j: number) => (
                <div className="money-line" key={j}>
                  <span>
                    {i.quantity} × {i.menu_items?.menu_name || i.menu_name || 'อาหาร'}{' '}
                    {i.note && <small>({i.note})</small>}
                  </span>
                  <b>{money(Number(i.price) * i.quantity)}</b>
                </div>
              ))}
              <MoneyLine label="ยอดรวม" value={o.total} total />
              <Status value={o.payment_status} />
              {s.demo && o.payment_method && (
                <p>วิธีชำระเงินทดลอง: {o.payment_method.replace('DEMO_', '')}</p>
              )}
            </section>
            {o.order_status === 'Completed' && s.role === 'customer' && (
              <section className="panel">
                <h2>รีวิวร้านอาหาร</h2>
                {o.review ? (
                  <p>รีวิวแล้ว · {o.review.rating} ดาว</p>
                ) : (
                  <>
                    <div className="stars">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <button key={n} aria-label={n + ' ดาว'} onClick={() => setRating(n)}>
                          <Star fill={n <= rating ? '#f7b74b' : 'none'} color="#f7b74b" />
                        </button>
                      ))}
                    </div>
                    <textarea
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="เขียนรีวิว"
                    />
                    <button className="primary" onClick={review}>
                      ส่งรีวิว
                    </button>
                  </>
                )}
              </section>
            )}
          </div>
          <div className="list-stack">
            <section className="panel">
              <h2>ข้อมูลการรับอาหาร</h2>
              <p>{o.order_type === 'PICKUP' ? 'รับที่ร้าน' : 'จัดส่งถึงที่'}</p>
              <h3>{o.restaurant?.rest_name}</h3>
              <p>
                {o.address?.receiver_name} · {o.address?.phone}
              </p>
              <p>
                <MapPin size={16} /> {o.address?.address || '—'}
              </p>
              <p>{date(o.created_at)}</p>
            </section>
            {o.order_type === 'PICKUP' && (
              <section className="panel qr">
                <h2>QR รับอาหาร</h2>
                {s.demo ? (
                  <>
                    <QRCodeSVG value={'DEMO-PICKUP:' + o.order_number} size={150} />
                    <b>{o.order_number}</b>
                    <p>QR ตัวอย่างสำหรับทดสอบ UI เท่านั้น</p>
                  </>
                ) : (
                  <p>รอ API สำหรับตรวจสอบ QR รับอาหาร</p>
                )}
              </section>
            )}
          </div>
        </div>
      ) : (
        !r.loading && <Empty title="ไม่พบออเดอร์" />
      )}
    </>
  )
}
