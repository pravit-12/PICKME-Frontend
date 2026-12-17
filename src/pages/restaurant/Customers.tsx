import { money, RecordData } from '../../data'
import { useList, useStore } from '../../store'
import { Heading, Load } from '../../ui'

export function RestaurantCustomers() {
  const s = useStore(),
    r = useList('/restaurant/orders', 'orders')
  const orders = s.demo ? s.data.orders.filter((o) => o.rest_id === 1) : r.items
  const customers = Object.values(
    orders.reduce((out: Record<string, RecordData>, o: RecordData) => {
      const user = o.orderedBy || o.address
      if (!user) return out
      const key = String(user.id || user.phone || user.receiver_name)
      if (!out[key])
        out[key] = {
          name: user.receiver_name || [user.first_name, user.last_name].filter(Boolean).join(' '),
          count: 0,
          spent: 0,
        }
      out[key].count++
      if (o.order_status === 'Completed') out[key].spent += Number(o.total)
      return out
    }, {}),
  ) as RecordData[]
  return (
    <>
      <Heading title="ลูกค้าของร้าน" subtitle="สรุปจากคำสั่งซื้อของร้านเท่านั้น" />
      <Load {...r} />
      <div className="panel table-wrap">
        <table>
          <thead>
            <tr>
              <th>ลูกค้า</th>
              <th>จำนวนออเดอร์</th>
              <th>ยอดซื้อสำเร็จ</th>
            </tr>
          </thead>
          <tbody>
            {customers.map((x, i) => (
              <tr key={i}>
                <td>{x.name}</td>
                <td>{x.count}</td>
                <td>{money(x.spent)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!customers.length && <p>ยังไม่มีรายการ</p>}
      </div>
    </>
  )
}
