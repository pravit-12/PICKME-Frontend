import {
  CalendarDays,
  Clock,
  Heart,
  MapPin,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  Star,
} from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { RecordData, catName, money } from '../../data'
import { errorText } from '../../services/api'
import { useList, useResource, useStore } from '../../store'
import { Field, Heading, Load, Media, Modal, Section, Status } from '../../ui'
import { useCart } from './CartState'

export function RestaurantDetail() {
  const { id } = useParams(),
    restId = Number(id)
  const s = useStore(),
    nav = useNavigate()
  const rr = useResource('/restaurants/' + restId)
  const mr = useList('/restaurants/' + restId + '/menus', 'menus')
  const reviews = useList('/restaurants/' + restId + '/reviews', 'reviews')
  const cart = useCart()
  const x = s.demo ? s.data.restaurants.find((r) => r.id === restId) : rr.data
  const menus = s.demo ? s.data.menus.filter((m) => m.rest_id === restId) : mr.items
  const [q, setQ] = useState(''),
    [cat, setCat] = useState('ทั้งหมด'),
    [selected, setSelected] = useState<RecordData | null>(null),
    [qty, setQty] = useState(1),
    [note, setNote] = useState(''),
    [busy, setBusy] = useState(false)
  const add = async () => {
    if (!selected) return
    setBusy(true)
    try {
      if (cart.items.some((i) => i.rest_id !== restId))
        throw new Error('กรุณาเคลียร์ตะกร้าร้านเดิมก่อนสั่งจากร้านใหม่')
      const existing = cart.items.find((i) => i.id === selected.id)
      if (qty + Number(existing?.quantity || 0) > Number(selected.stock))
        throw new Error('จำนวนเกินสินค้าคงเหลือ')
      if (s.demo)
        s.setData((d) => ({
          ...d,
          cart: existing
            ? d.cart.map((i) =>
                i.id === selected.id ? { ...i, quantity: i.quantity + qty, note } : i,
              )
            : [...d.cart, { ...selected, quantity: qty, note }],
        }))
      else await s.mutate('POST', '/user/cart', { cart: [{ id: selected.id, count: qty, note }] })
      setSelected(null)
      s.toast('เพิ่มอาหารลงตะกร้าแล้ว')
    } catch (e) {
      s.toast(errorText(e))
    } finally {
      setBusy(false)
    }
  }
  const favorite = async (m: RecordData) => {
    try {
      if (s.demo)
        s.setData((d) => ({
          ...d,
          favorites: d.favorites.includes(m.id)
            ? d.favorites.filter((i) => i !== m.id)
            : [...d.favorites, m.id],
        }))
      else await s.mutate('POST', '/favorites/menus', { menu_id: m.id })
      s.toast('อัปเดตรายการโปรดแล้ว')
    } catch (e) {
      s.toast(errorText(e))
    }
  }
  return (
    <>
      <Heading back title={x?.rest_name || 'ร้านอาหาร'} subtitle={x?.rest_description}>
        <Link className="secondary" to={'/reservations?restaurant=' + restId}>
          <CalendarDays size={18} /> จองโต๊ะ
        </Link>
        <Link className="primary" to="/cart">
          <ShoppingBag size={18} /> ตะกร้า ({cart.items.reduce((n, i) => n + i.quantity, 0)})
        </Link>
      </Heading>
      <Load {...rr} />
      {x && (
        <div className="restaurant-banner">
          <Media wide item={x} />
          <div>
            <h2>{x.rest_name}</h2>
            <p>
              <MapPin size={16} /> {x.rest_address || 'ไม่ระบุที่อยู่'}
            </p>
            <p>
              <Clock size={16} /> {x.open_time} – {x.close_time}
            </p>
            <Status value={x.is_open ? 'เปิดอยู่' : 'ปิดร้าน'} />
          </div>
        </div>
      )}
      <div className="searchbox">
        <Search size={18} />
        <input placeholder="ค้นหาเมนู" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <div className="chips">
        {['ทั้งหมด', ...new Set(menus.map(catName))].map((c) => (
          <button key={c} className={cat === c ? 'active' : ''} onClick={() => setCat(c)}>
            {c}
          </button>
        ))}
      </div>
      <Load {...mr} />
      <div className="menu-grid">
        {menus
          .filter(
            (m) =>
              (cat === 'ทั้งหมด' || catName(m) === cat) &&
              m.menu_name.toLowerCase().includes(q.toLowerCase()),
          )
          .map((m) => (
            <article className="menu-card" key={m.id}>
              <Media item={m} />
              <div className="menu-info">
                <div className="row-between">
                  <h3>{m.menu_name}</h3>
                  <button
                    className="icon-button"
                    aria-label="รายการโปรด"
                    onClick={() => favorite(m)}
                  >
                    <Heart
                      size={18}
                      fill={s.demo && s.data.favorites.includes(m.id) ? '#ee4b89' : 'none'}
                    />
                  </button>
                </div>
                <p>{m.menu_description}</p>
                <div className="row-between">
                  <b>{money(m.price)}</b>
                  <button
                    className="round-add"
                    disabled={
                      !m.status || m.stock <= 0 || (!s.demo && (cart.loading || !!cart.error))
                    }
                    aria-label={'เพิ่ม' + m.menu_name}
                    onClick={() => {
                      setSelected(m)
                      setQty(1)
                      setNote('')
                    }}
                  >
                    <Plus size={20} />
                  </button>
                </div>
              </div>
            </article>
          ))}
      </div>
      {!s.demo && (
        <section className="panel">
          <Section title="รีวิวร้านอาหาร" />
          <Load {...reviews} />
          {reviews.items.map((v: RecordData) => (
            <div key={v.id} className="money-line">
              <span>{v.comment || 'ไม่มีความคิดเห็น'}</span>
              <span className="rating">
                <Star size={15} fill="currentColor" />
                {v.rating}
              </span>
            </div>
          ))}
          {!reviews.items.length && !reviews.loading && <p>ยังไม่มีรีวิว</p>}
        </section>
      )}
      {selected && (
        <Modal title={selected.menu_name} onClose={() => setSelected(null)}>
          <Media item={selected} wide />
          <p>{selected.menu_description}</p>
          <Field label="หมายเหตุถึงร้าน">
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="เช่น ไม่เผ็ด"
            />
          </Field>
          <div className="row-between">
            <div className="stepper">
              <button disabled={qty <= 1} onClick={() => setQty(qty - 1)}>
                <Minus size={16} />
              </button>
              <b>{qty}</b>
              <button disabled={qty >= selected.stock} onClick={() => setQty(qty + 1)}>
                <Plus size={16} />
              </button>
            </div>
            <button className="primary" disabled={busy} onClick={add}>
              เพิ่มลงตะกร้า · {money(selected.price * qty)}
            </button>
          </div>
        </Modal>
      )}
      <button className="floating-cart" onClick={() => nav('/cart')}>
        <ShoppingBag size={20} /> ไปที่ตะกร้า ({cart.items.reduce((n, i) => n + i.quantity, 0)}){' '}
        <b>{money(cart.items.reduce((n, i) => n + i.price * i.quantity, 0))}</b>
      </button>
    </>
  )
}
