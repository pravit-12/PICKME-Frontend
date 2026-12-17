import {
  CalendarDays,
  Check,
  ShoppingBag,
  Store as StoreIcon,
  Ticket,
  Utensils,
  Wallet,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { date, money } from '../../data'
import { useList, useStore } from '../../store'
import { Heading, Load, Section, Status } from '../../ui'
import { Stats } from '../shared/Stats'

export function RestaurantDashboard() {
  const s = useStore(),
    r = useList('/restaurant/orders', 'orders')
  const orders = s.demo ? s.data.orders.filter((x) => x.rest_id === 1) : r.items
  const today = orders.filter(
    (x) => new Date(x.created_at).toDateString() === new Date().toDateString(),
  )
  const done = today.filter((x) => x.order_status === 'Completed')
  return (
    <>
      <Heading title="ภาพรวมร้านอาหาร" subtitle="จัดการร้านและคำสั่งซื้อจากหน้าจอเดียว">
        <Link className="primary" to="/orders">
          จัดการออเดอร์
        </Link>
      </Heading>
      <Load {...r} />
      <Stats
        items={[
          ['ออเดอร์วันนี้', today.length, ShoppingBag],
          ['กำลังทำอาหาร', today.filter((x) => x.order_status === 'Preparing').length, Utensils],
          ['สำเร็จแล้ว', done.length, Check],
          ['ยอดขายสำเร็จวันนี้', money(done.reduce((n, x) => n + Number(x.total), 0)), Wallet],
        ]}
      />
      <div className="split">
        <section className="panel">
          <Section title="ออเดอร์ล่าสุด" to="/orders" />
          {orders.slice(0, 6).map((o) => (
            <Link className="order-row" to={'/orders/' + o.id} key={o.id}>
              <div className="order-icon">
                <ShoppingBag />
              </div>
              <div className="grow">
                <b>#{o.order_number}</b>
                <p>{date(o.created_at)}</p>
              </div>
              <Status value={o.order_status} />
              <b>{money(o.total)}</b>
            </Link>
          ))}
          {!orders.length && <p>ยังไม่มีออเดอร์</p>}
        </section>
        <section className="panel">
          <Section title="จัดการร้าน" />
          <div className="action-list">
            <Link to="/menus">
              <Utensils /> เมนูอาหาร
            </Link>
            <Link to="/reservations">
              <CalendarDays /> คิวและการจองโต๊ะ
            </Link>
            <Link to="/promotions">
              <Ticket /> โปรโมชัน
            </Link>
            <Link to="/reports">
              <Wallet /> รายงานยอดขาย
            </Link>
            <Link to="/settings">
              <StoreIcon /> ตั้งค่าร้าน
            </Link>
          </div>
        </section>
      </div>
    </>
  )
}
