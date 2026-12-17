import { Ticket } from 'lucide-react'
import { useState } from 'react'
import { money } from '../../data'
import { errorText } from '../../services/api'
import { useList, useStore } from '../../store'
import { Heading, Load, Section, Status } from '../../ui'

export function Coupons() {
  const s = useStore(),
    p = useList('/promotions', 'promotions'),
    r = useList('/coupons', 'coupons')
  const promos = s.demo ? s.data.promotions : p.items
  const coupons = s.demo ? s.data.coupons : r.items
  const [code, setCode] = useState('')
  async function save() {
    try {
      if (!code.trim()) throw new Error('กรุณากรอกรหัสคูปอง')
      if (s.demo) {
        if (code.toUpperCase() !== 'SWEET20') throw new Error('รหัสทดลองคือ SWEET20')
        if (s.data.coupons.some((c) => c.coupon_code === 'SWEET20')) throw new Error('บันทึกคูปองแล้ว')
        s.setData((d) => ({
          ...d,
          coupons: [...d.coupons, { id: Date.now(), coupon_code: 'SWEET20' }],
        }))
      } else await s.mutate('POST', '/coupons', { coupon_code: code })
      setCode('')
      s.toast('บันทึกคูปองแล้ว')
    } catch (e) {
      s.toast(errorText(e))
    }
  }
  return (
    <>
      <Heading title="โปรโมชันและคูปอง" back />
      <div className="panel">
        <Section title="เก็บคูปอง" />
        <div className="inline-form">
          <input
            placeholder={s.demo ? 'เช่น SWEET20' : 'กรอกรหัสคูปอง'}
            value={code}
            onChange={(e) => setCode(e.target.value)}
          />
          <button className="primary" onClick={save}>
            เก็บคูปอง
          </button>
        </div>
      </div>
      <Section title="คูปองของฉัน" />
      <Load {...r} />
      {coupons.map((x) => (
        <div className="coupon panel" key={x.id}>
          <Ticket />
          <b>{x.coupon_code || x.coupon?.coupon_code}</b>
          <Status value="เก็บแล้ว" />
        </div>
      ))}
      <Section title="โปรโมชันร้านอาหาร" />
      <Load {...p} />
      <div className="food-grid">
        {promos.map((x) => (
          <div className="coupon panel" key={x.id}>
            <Ticket size={30} />
            <div>
              <h3>{x.promotion_name}</h3>
              <p>
                ขั้นต่ำ {money(x.minimum_order)} · ลด{' '}
                {x.promotion_type === 'PERCENT' ? x.discount_value + '%' : money(x.discount_value)}
              </p>
              {s.demo && <small>รหัสทดลอง: SWEET20</small>}
            </div>
          </div>
        ))}
      </div>
    </>
  )
}
