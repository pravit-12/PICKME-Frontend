import { ShoppingBag, Wallet } from 'lucide-react'
import { useState } from 'react'
import { money } from '../../data'
import { useList, useStore } from '../../store'
import { Heading, Load, Section } from '../../ui'
import { Stats } from '../shared/Stats'

export function Sales() {
  const s = useStore(),
    r = useList('/restaurant/orders', 'orders')
  const [range, setRange] = useState('7')
  const all = s.demo ? s.data.orders.filter((x) => x.rest_id === 1) : r.items
  const orders = all.filter(
    (x) =>
      x.order_status === 'Completed' &&
      Date.now() - new Date(x.created_at).getTime() < Number(range) * 86400000,
  )
  const total = orders.reduce((n, o) => n + Number(o.total), 0)
  return (
    <>
      <Heading title="รายงานยอดขาย" subtitle="เฉพาะออเดอร์สำเร็จจากข้อมูลที่แสดง">
        <select value={range} onChange={(e) => setRange(e.target.value)}>
          <option value="1">วันนี้ (24 ชม.)</option>
          <option value="7">7 วัน</option>
          <option value="30">30 วัน</option>
        </select>
      </Heading>
      <Load {...r} />
      <Stats
        items={[
          ['ยอดขาย', money(total), Wallet],
          ['ออเดอร์สำเร็จ', orders.length, ShoppingBag],
          ['ยอดเฉลี่ย', money(orders.length ? total / orders.length : 0), Wallet],
        ]}
      />
      <section className="panel">
        <Section title="ยอดแยกตามวิธีรับอาหาร" />
        {['DELIVERY', 'PICKUP'].map((t) => {
          const n = orders
            .filter((o) => o.order_type === t)
            .reduce((a, x) => a + Number(x.total), 0)
          return (
            <div key={t} className="bar-row">
              <span>{t === 'DELIVERY' ? 'จัดส่ง' : 'รับที่ร้าน'}</span>
              <div className="bar-track">
                <div style={{ width: (total ? (n / total) * 100 : 0) + '%' }} />
              </div>
              <b>{money(n)}</b>
            </div>
          )
        })}
      </section>
    </>
  )
}
