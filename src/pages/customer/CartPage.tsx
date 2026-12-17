import { ChevronRight, Minus, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { RecordData, money } from '../../data'
import { errorText } from '../../services/api'
import { useStore } from '../../store'
import { Empty, Heading, Load, Media, MoneyLine, Section } from '../../ui'
import { useCart } from './CartState'

export function CartPage() {
  const s = useStore(),
    c = useCart()
  const items = c.items
  const [busy, setBusy] = useState(false)
  const sub = items.reduce((n, i) => n + Number(i.price) * i.quantity, 0)
  async function change(i: RecordData, delta: number) {
    if (busy) return
    if (i.quantity + delta > i.stock) return s.toast('สินค้าคงเหลือไม่เพียงพอ')
    setBusy(true)
    try {
      if (s.demo)
        s.setData((d) => ({
          ...d,
          cart: d.cart
            .map((x) => (x.id === i.id ? { ...x, quantity: x.quantity + delta } : x))
            .filter((x) => x.quantity > 0),
        }))
      else if (delta > 0)
        await s.mutate('POST', '/user/cart', { cart: [{ id: i.id, count: delta, note: i.note }] })
    } catch (e) {
      s.toast(errorText(e))
    } finally {
      setBusy(false)
    }
  }
  async function clear() {
    if (!window.confirm('ล้างตะกร้าทั้งหมดหรือไม่?')) return
    setBusy(true)
    try {
      if (s.demo) s.setData((d) => ({ ...d, cart: [] }))
      else await s.mutate('DELETE', '/user/cart')
      s.toast('ล้างตะกร้าแล้ว')
    } catch (e) {
      s.toast(errorText(e))
    } finally {
      setBusy(false)
    }
  }
  return (
    <>
      <Heading title="ตะกร้าอาหาร" subtitle={items.length + ' รายการ'} back>
        {items.length > 0 && (
          <button className="secondary" disabled={busy} onClick={clear}>
            <Trash2 size={17} /> ล้างตะกร้า
          </button>
        )}
      </Heading>
      <Load {...c} />
      {items.length === 0 ? (
        <Empty title="ตะกร้ายังว่างอยู่" description="เลือกเมนูอร่อยจากร้านโปรดก่อนนะ">
          <Link className="primary" to="/restaurants">
            เลือกร้านอาหาร
          </Link>
        </Empty>
      ) : (
        <div className="split">
          <section className="panel">
            <Section title="รายการอาหาร" />
            {items.map((i) => (
              <div className="cart-row" key={i.id}>
                <Media item={i} />
                <div className="grow">
                  <h3>{i.menu_name}</h3>
                  <p>{i.note || 'ไม่มีหมายเหตุ'}</p>
                  <b>{money(i.price * i.quantity)}</b>
                </div>
                <div className="stepper">
                  <button
                    aria-label="ลดจำนวน"
                    disabled={!s.demo || busy}
                    onClick={() => change(i, -1)}
                  >
                    <Minus size={16} />
                  </button>
                  <b>{i.quantity}</b>
                  <button
                    aria-label="เพิ่มจำนวน"
                    disabled={busy || i.quantity >= i.stock}
                    onClick={() => change(i, 1)}
                  >
                    <Plus size={16} />
                  </button>
                </div>
                {s.demo && (
                  <button
                    className="icon-button"
                    aria-label="ลบรายการ"
                    onClick={() => change(i, -i.quantity)}
                  >
                    <Trash2 size={18} />
                  </button>
                )}
              </div>
            ))}
            {!s.demo && (
              <div className="notice">
                API ปัจจุบันรองรับเพิ่มจำนวนและล้างตะกร้าทั้งหมดเท่านั้น ยังไม่รองรับลบหรือแก้จำนวนรายเมนู
              </div>
            )}
            <Link to={'/restaurants/' + items[0].rest_id} className="secondary">
              <Plus size={16} /> เพิ่มเมนู
            </Link>
          </section>
          <section className="panel summary">
            <h2>สรุปคำสั่งซื้อ</h2>
            <MoneyLine label="ยอดอาหาร" value={sub} />
            <p className="muted">ค่าส่งและส่วนลดจะคำนวณในขั้นตอนต่อไป</p>
            <MoneyLine total label="ยอดเบื้องต้น" value={sub} />
            <Link className="primary full" to="/checkout">
              ดำเนินการต่อ <ChevronRight size={18} />
            </Link>
          </section>
        </div>
      )}
    </>
  )
}
