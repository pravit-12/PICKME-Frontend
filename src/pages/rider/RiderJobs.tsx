import { Bike, MapPin, ShoppingBag, Wallet } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { money } from '../../data'
import { useStore } from '../../store'
import { Empty, Heading, MoneyLine, Status } from '../../ui'
import { Stats } from '../shared/Stats'

export function RiderJobs() {
  const s = useStore(),
    nav = useNavigate()
  const [tab, setTab] = useState('new')
  const available = s.data.orders.filter(
    (o) => o.order_status === 'Ready' && o.order_type !== 'PICKUP',
  )
  const active = s.data.deliveries.filter(
    (d) => d.delivery_status !== 'DELIVERED' && d.delivery_status !== 'CANCELLED',
  )
  const history = s.data.deliveries.filter((d) => d.delivery_status === 'DELIVERED')
  const list = tab === 'new' ? available : tab === 'active' ? active : history
  return (
    <>
      <Heading title="งานจัดส่ง" subtitle="รับงานและจัดส่งอาหารให้ลูกค้า">
        {s.demo && (
          <button
            className={'toggle ' + (s.data.riderOnline ? 'on' : '')}
            onClick={() => s.setData((d) => ({ ...d, riderOnline: !d.riderOnline }))}
          >
            {s.data.riderOnline ? 'ออนไลน์' : 'ออฟไลน์'}
          </button>
        )}
      </Heading>
      {!s.demo ? (
        <div className="notice">
          API ทีมยังไม่มีรายการงานว่างและรายการงานของไรเดอร์ที่ใช้ได้สำหรับบัญชีไรเดอร์ จึงไม่แสดงข้อมูลสมมติในโหมดจริง{' '}
          <Link to="/notifications">ดูการแจ้งเตือนของฉัน</Link>
        </div>
      ) : (
        <>
          <Stats
            items={[
              ['งานใหม่', available.length, Bike],
              ['กำลังจัดส่ง', active.length, ShoppingBag],
              ['รายได้จากงานสำเร็จ', money(history.reduce((n, d) => n + Number(d.fee), 0)), Wallet],
            ]}
          />
          <div className="chips">
            {[
              ['new', 'งานใหม่'],
              ['active', 'กำลังจัดส่ง'],
              ['history', 'ประวัติการส่ง'],
            ].map(([v, label]) => (
              <button className={tab === v ? 'active' : ''} key={v} onClick={() => setTab(v)}>
                {label}
              </button>
            ))}
          </div>
          {!list.length ? (
            <Empty title="ยังไม่มีงานในรายการนี้" />
          ) : (
            <div className="food-grid">
              {list.map((x) => {
                const o = tab === 'new' ? x : s.data.orders.find((o) => o.id === x.order_id)
                return (
                  <article key={x.id} className="panel job">
                    <div className="row-between">
                      <h3>#{o?.order_number}</h3>
                      <Status value={tab === 'new' ? 'งานใหม่' : x.delivery_status} />
                    </div>
                    <h3>{o?.restaurant?.rest_name}</h3>
                    <p>
                      <MapPin size={16} /> {o?.address?.address}
                    </p>
                    <MoneyLine
                      label="รายได้ต่อเที่ยว (ตัวอย่าง)"
                      value={x.fee || o?.delivery_fee || 25}
                    />
                    <button
                      className="primary full"
                      disabled={tab === 'new' && !s.data.riderOnline}
                      onClick={() => nav(tab === 'new' ? '/job/' + x.id : '/delivery/' + x.id)}
                    >
                      {tab === 'new' ? 'ดูรายละเอียดงาน' : 'ดูรายละเอียดการส่ง'}
                    </button>
                  </article>
                )
              })}
            </div>
          )}
        </>
      )}
    </>
  )
}
