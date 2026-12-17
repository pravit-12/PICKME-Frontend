import { ShieldCheck, Store as StoreIcon, Truck, Wallet } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { RecordData, money } from '../../data'
import { TestPayment } from '../../Payment'
import { errorText, request } from '../../services/api'
import { verifiedPrivateLists } from '../../services/features'
import { CheckoutSummary, parseCheckoutSummary } from '../../services/contracts'
import { useList, useStore } from '../../store'
import { Empty, Heading, Load, MoneyLine, Section } from '../../ui'
import { useCart } from './CartState'

export function Checkout() {
  const s = useStore(),
    c = useCart(),
    a = useList(verifiedPrivateLists() ? '/user/address' : null),
    nav = useNavigate()
  const addresses = s.demo
    ? s.data.addresses
    : a.items.filter((x) => Number(x.user_id) === s.user?.id)
  const [addressId, setAddressId] = useState<number>(0),
    [type, setType] = useState('DELIVERY'),
    [promo, setPromo] = useState(''),
    [discount, setDiscount] = useState(0),
    [summary, setSummary] = useState<CheckoutSummary | null>(null),
    [busy, setBusy] = useState(false),
    [payment, setPayment] = useState(false),
    [demoMethod, setDemoMethod] = useState('CARD'),
    [message, setMessage] = useState('')
  const sub = c.items.reduce((n, i) => n + Number(i.price) * i.quantity, 0)
  const address =
    addresses.find((x) => x.id === addressId) || addresses.find((x) => x.is_default) || addresses[0]
  const addressKey = address?.id
  const currentSummary = s.demo
    ? {
        subtotal: sub,
        delivery_fee: type === 'DELIVERY' ? 25 : 0,
        service_fee: 0,
        discount,
        total: Math.max(0, sub + (type === 'DELIVERY' ? 25 : 0) - discount),
      }
    : summary
  useEffect(() => {
    setSummary(null)
    setPayment(false)
    if (s.demo || !addressKey || !c.items.length) return
    let active = true
    setMessage('กำลังคำนวณยอดจาก API…')
    request('POST', '/checkout/summary', { address_id: addressKey })
      .then((x) => {
        if (active) {
          setSummary(parseCheckoutSummary(x, Number(addressKey)))
          setMessage('')
        }
      })
      .catch((e) => {
        if (active) setMessage(errorText(e))
      })
    return () => {
      active = false
    }
  }, [s.demo, addressKey, sub, c.items.length, s.refresh])
  async function apply() {
    if (!promo.trim()) return
    if (s.demo) {
      const p = s.data.promotions.find(
        (p) => String(p.id) === promo || promo.toUpperCase() === 'SWEET20',
      )
      if (!p || p.rest_id !== c.items[0]?.rest_id || sub < Number(p.minimum_order))
        return s.toast('ไม่สามารถใช้โปรโมชันนี้กับตะกร้าได้')
      setDiscount(
        Math.min(
          Number(p.max_discount),
          p.promotion_type === 'FIXED'
            ? Number(p.discount_value)
            : (sub * Number(p.discount_value)) / 100,
        ),
      )
      s.toast('ใช้ส่วนลดตัวอย่างแล้ว')
    } else {
      s.toast('API checkout ยังไม่รวมส่วนลดที่เลือกในยอดชำระจริง')
    }
  }
  function finish(order: RecordData) {
    nav('/orders/' + order.id)
  }
  function demoPay() {
    if (!address || !currentSummary || !c.items.length || busy) return
    setBusy(true)
    const id = Date.now()
    const order = {
      ...currentSummary,
      id,
      order_number: 'DEMO-' + String(id).slice(-6),
      rest_id: c.items[0].rest_id,
      restaurant: s.data.restaurants.find((r) => r.id === c.items[0].rest_id),
      order_status: 'Not Process',
      payment_status: 'PAID',
      payment_method: 'DEMO_' + demoMethod,
      order_type: type,
      estimated_time: 30,
      created_at: new Date().toISOString(),
      address,
      menu_items: c.items.map((i) => ({
        menu_items: i,
        price: i.price,
        quantity: i.quantity,
        note: i.note,
      })),
    }
    s.setData((d) => ({
      ...d,
      cart: [],
      orders: [order, ...d.orders],
      notifications: [
        {
          id,
          title: 'สั่งอาหารสำเร็จ (ทดลอง)',
          message: 'ออเดอร์ ' + order.order_number,
          is_read: false,
          created_at: new Date().toISOString(),
        },
        ...d.notifications,
      ],
    }))
    finish(order)
  }
  return (
    <>
      <Heading back title="เช็กเอาต์และชำระเงิน" subtitle="ตรวจสอบรายการและวิธีรับอาหาร" />
      <Load {...c} />
      <Load {...a} />
      {!s.demo && !verifiedPrivateLists() && (
        <div className="notice">
          การเลือกที่อยู่จริงยังไม่เปิด เพราะทีม Backend ต้องยืนยันการแยกข้อมูลของแต่ละบัญชีก่อน
        </div>
      )}
      {!c.items.length ? (
        <Empty title="ไม่มีสินค้าในตะกร้า">
          <Link to="/restaurants" className="primary">
            เลือกอาหาร
          </Link>
        </Empty>
      ) : (
        <div className="split">
          <div className="list-stack">
            <section className="panel">
              <Section title="วิธีรับอาหาร" />
              <div className="choice-grid">
                <button
                  className={type === 'DELIVERY' ? 'choice selected' : 'choice'}
                  onClick={() => {
                    setType('DELIVERY')
                    setPayment(false)
                  }}
                >
                  <Truck /> จัดส่งถึงที่
                </button>
                <button
                  className={type === 'PICKUP' ? 'choice selected' : 'choice'}
                  disabled={!s.demo}
                  onClick={() => {
                    setType('PICKUP')
                    setPayment(false)
                  }}
                >
                  <StoreIcon /> รับที่ร้าน
                </button>
              </div>
              {!s.demo && (
                <p className="muted">รับที่ร้านเปิดให้ทดลองใน Demo เท่านั้น เนื่องจาก API ต้องใช้ที่อยู่และค่าส่ง</p>
              )}
            </section>
            <section className="panel">
              <Section title="ที่อยู่จัดส่ง">
                <Link to="/addresses">จัดการที่อยู่</Link>
              </Section>
              {addresses.map((x) => (
                <label className="radio-row" key={x.id}>
                  <input
                    type="radio"
                    name="address"
                    checked={x.id === address?.id}
                    onChange={() => {
                      setAddressId(x.id)
                      setPayment(false)
                    }}
                  />
                  <div>
                    <b>
                      {x.receiver_name} · {x.phone}
                    </b>
                    <p>{x.address}</p>
                  </div>
                </label>
              ))}
              {!addresses.length && (
                <Link className="secondary" to="/addresses">
                  เพิ่มที่อยู่ก่อนชำระเงิน
                </Link>
              )}
            </section>
            <section className="panel">
              <Section title="รายการอาหาร" />
              {c.items.map((i) => (
                <div className="money-line" key={i.id}>
                  <span>
                    {i.quantity} × {i.menu_name}
                  </span>
                  <b>{money(i.price * i.quantity)}</b>
                </div>
              ))}
            </section>
            <section className="panel">
              <Section title="คูปองและโปรโมชัน" />
              <div className="inline-form">
                <input
                  placeholder={s.demo ? 'SWEET20 หรือ ID โปรโมชัน' : 'รหัสโปรโมชัน'}
                  value={promo}
                  onChange={(e) => setPromo(e.target.value)}
                />
                <button className="secondary" onClick={apply} disabled={!s.demo}>
                  ใช้ส่วนลด
                </button>
              </div>
              {!s.demo && <p className="muted">รอทีม Backend รองรับส่วนลดในยอด checkout</p>}
            </section>
          </div>
          <div className="list-stack">
            <section className="panel summary">
              <Section title="ยอดชำระเงิน" />
              {message && <div className="notice">{message}</div>}
              {currentSummary && (
                <>
                  <MoneyLine label="ค่าอาหาร" value={currentSummary.subtotal} />
                  <MoneyLine label="ค่าจัดส่ง" value={currentSummary.delivery_fee} />
                  <MoneyLine label="ค่าบริการ" value={currentSummary.service_fee} />
                  <MoneyLine label="ส่วนลด" value={-Number(currentSummary.discount)} />
                  <MoneyLine label="รวมทั้งหมด" total value={currentSummary.total} />
                </>
              )}
            </section>
            <section className="panel">
              <Section title="วิธีชำระเงิน" />
              {s.demo ? (
                <>
                  <div className="notice">เลือกวิธีชำระเงินเพื่อทดลองเท่านั้น</div>
                  {[
                    ['CARD', 'บัตรเครดิต / เดบิต'],
                    ['PROMPTPAY', 'QR PromptPay'],
                    ['WALLET', 'กระเป๋าเงินออนไลน์'],
                  ].map(([method, label]) => (
                    <label className="radio-row" key={method}>
                      <input
                        type="radio"
                        name="demo-payment"
                        value={method}
                        checked={demoMethod === method}
                        onChange={() => setDemoMethod(method)}
                      />
                      <Wallet size={20} />
                      <div>
                        <b>{label} (จำลอง)</b>
                        <p>ไม่มีการเรียกเก็บเงินจริง</p>
                      </div>
                    </label>
                  ))}
                </>
              ) : (
                <label className="radio-row">
                  <input type="radio" checked readOnly />
                  <Wallet size={20} />
                  <div>
                    <b>Stripe (โหมดทดสอบ)</b>
                    <p>กรอกข้อมูลผ่านหน้าชำระเงิน Stripe เท่านั้น</p>
                  </div>
                </label>
              )}
              {s.demo ? (
                <button
                  className="primary full"
                  disabled={busy || !address || !currentSummary}
                  onClick={demoPay}
                >
                  ยืนยันชำระเงินจำลอง {money(currentSummary?.total)}
                </button>
              ) : !payment ? (
                <button
                  className="primary full"
                  disabled={!address || !summary}
                  onClick={() => setPayment(true)}
                >
                  ไปชำระเงินแบบทดสอบ
                </button>
              ) : (
                summary && (
                  <TestPayment summary={summary} addressId={addressKey} onFinish={finish} />
                )
              )}
              <p className="safe-note">
                <ShieldCheck size={16} />{' '}
                {s.demo ? 'Demo ไม่ใช้ข้อมูลบัตรหรือเงินจริง' : 'ไม่บันทึกข้อมูลบัตรในเว็บไซต์'}
              </p>
            </section>
          </div>
        </div>
      )}
    </>
  )
}
