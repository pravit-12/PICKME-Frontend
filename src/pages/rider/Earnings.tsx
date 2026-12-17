import { Bike, Clock, Wallet } from 'lucide-react'
import { money, RecordData } from '../../data'
import { useList, useResource, useStore } from '../../store'
import { Heading, Load, Section, Status } from '../../ui'
import { Stats } from '../shared/Stats'

export function Earnings() {
  const s = useStore(),
    r = useResource('/my-earnings'),
    p = useList('/my-penalties', 'penalties')
  const demo = s.data.deliveries.filter((d) => d.delivery_status === 'DELIVERED')
  const items = s.demo
    ? demo.map((d) => ({
        id: d.id,
        total_amount: d.fee,
        delivery: { order: s.data.orders.find((o) => o.id === d.order_id) },
        earning_status: 'PENDING',
      }))
    : r.data?.earnings || []
  const total = s.demo
    ? demo.reduce((n, d) => n + Number(d.fee), 0)
    : r.data?.summary?.total_earnings
  return (
    <>
      <Heading title="รายได้ของฉัน" />
      <Load {...r} />
      <Stats
        items={[
          ['รายได้รวม', money(total), Wallet],
          ['จำนวนรายการ', items.length, Bike],
          ['รอจ่าย', money(s.demo ? total : r.data?.summary?.pending_earnings), Clock],
        ]}
      />
      <section className="panel">
        <Section title="ประวัติรายได้" />
        {items.length ? (
          items.map((x: RecordData) => (
            <div key={x.id} className="money-line">
              <b>#{x.delivery?.order?.order_number || x.id}</b>
              <Status value={x.earning_status} />
              <b>{money(x.total_amount)}</b>
            </div>
          ))
        ) : (
          <p>ยังไม่มีรายได้</p>
        )}
      </section>
      <section className="panel">
        <Section title="รายการค่าปรับ" />
        <Load {...p} />
        {p.items.map((x) => (
          <div className="money-line" key={x.id}>
            <span>{x.reason || x.penalty_reason || 'ค่าปรับ'}</span>
            <b>{money(x.amount || x.penalty_amount)}</b>
          </div>
        ))}
        {!p.items.length && <p>ยังไม่มีรายการ</p>}
      </section>
    </>
  )
}
