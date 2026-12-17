import { ShoppingBag, Store as StoreIcon, Users, Wallet } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useResource, useStore } from '../../store'
import { Heading, Load } from '../../ui'
import { Stats } from '../shared/Stats'

export function AdminDashboard() {
  const s = useStore(),
    r = useResource('/dashboard', 'dashboard')
  return (
    <>
      <Heading title="ภาพรวมระบบ" />
      <Load {...r} />
      <Stats
        items={[
          ['ผู้ใช้งาน', s.demo ? s.data.users.length : (r.data?.users?.total ?? '—'), Users],
          [
            'ร้านอาหาร',
            s.demo ? s.data.restaurants.length : (r.data?.restaurants?.total ?? '—'),
            StoreIcon,
          ],
          ['ออเดอร์', s.demo ? s.data.orders.length : (r.data?.orders?.total ?? '—'), ShoppingBag],
        ]}
      />
      <section className="panel action-list">
        <Link to="/users">
          <Users /> ผู้ใช้งาน
        </Link>
        <Link to="/approvals">
          <StoreIcon /> อนุมัติร้านอาหาร
        </Link>
        <Link to="/platform">
          <Wallet /> ตั้งค่าค่าคอมมิชชัน
        </Link>
      </section>
    </>
  )
}
