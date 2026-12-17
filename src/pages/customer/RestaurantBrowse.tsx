import {
  CalendarDays,
  ChevronRight,
  Clock,
  Heart,
  MapPin,
  Search,
  ShoppingBag,
  Star,
  Ticket,
} from 'lucide-react'
import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { RecordData, catName } from '../../data'
import { useList, useStore } from '../../store'
import { Empty, Heading, Load, Media, Section, Status } from '../../ui'

export function CustomerHome() {
  const browse = useLocation().pathname === '/restaurants'
  const s = useStore()
  const r = useList('/restaurants')
  const list = s.demo ? s.data.restaurants : r.items.filter((x: RecordData) => x.approve)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('ทั้งหมด')
  const cats = ['ทั้งหมด', ...new Set(list.map(catName))]
  const filtered = list.filter(
    (x) =>
      (category === 'ทั้งหมด' || catName(x) === category) &&
      [x.rest_name, x.rest_description, catName(x)]
        .join(' ')
        .toLowerCase()
        .includes(search.toLowerCase()),
  )
  return (
    <>
      <Heading
        title={
          browse
            ? 'สำรวจร้านอาหาร'
            : s.user?.firstname
              ? 'สวัสดี ' + s.user.firstname + ' 👋'
              : 'วันนี้อยากทานอะไรดี?'
        }
        subtitle={browse ? 'ค้นหาร้านโปรดและเลือกเมนูที่คุณชอบ' : 'สั่งอาหารอร่อย หรือจองโต๊ะร้านโปรดได้ในที่เดียว'}
      >
        <Link className="secondary" to="/addresses">
          <MapPin size={18} /> ที่อยู่จัดส่ง
        </Link>
      </Heading>
      <div className="searchbox">
        <Search size={20} />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="ค้นหาร้านอาหาร หรือประเภทอาหาร"
        />
      </div>
      {!browse && (
        <>
          <div className="hero">
            <div>
              <span className="hero-tag">มื้ออร่อยของคุณ</span>
              <h2>
                อิ่มอร่อยทุกวัน
                <br />
                ส่งถึงที่ หรือจองโต๊ะ
              </h2>
              <p>เลือกร้านโปรด แล้วเริ่มสั่งอาหารได้เลย</p>
              <a className="hero-button" href="#restaurants">
                ค้นหาร้านอาหาร <ChevronRight size={16} />
              </a>
            </div>
            <div className="hero-food">
              <span>🍱</span>
              <span>🍓</span>
              <span>🍜</span>
            </div>
          </div>
          <div className="quick-grid">
            <Link to="/reservations">
              <CalendarDays />
              จองโต๊ะ
            </Link>
            <Link to="/coupons">
              <Ticket />
              คูปอง
            </Link>
            <Link to="/favorites">
              <Heart />
              รายการโปรด
            </Link>
            <Link to="/orders">
              <ShoppingBag />
              คำสั่งซื้อ
            </Link>
          </div>
        </>
      )}
      <Section title="หมวดหมู่อาหาร" />
      <div className="chips">
        {cats.map((c) => (
          <button key={c} className={c === category ? 'active' : ''} onClick={() => setCategory(c)}>
            {c}
          </button>
        ))}
      </div>
      <div id="restaurants">
        <Section title={browse ? 'ร้านอาหารทั้งหมด' : 'ร้านอาหารแนะนำ'} />
      </div>
      <Load {...r} />
      <div className="food-grid">
        {filtered.map((x) => (
          <RestaurantCard key={x.id} x={x} />
        ))}
      </div>
      {!filtered.length && !r.loading && <Empty title="ไม่พบร้านอาหาร" />}
    </>
  )
}

function RestaurantCard({ x }: { x: RecordData }) {
  return (
    <Link to={'/restaurants/' + x.id} className="restaurant-card">
      <Media item={x} wide />
      <div className="card-body">
        <div className="row-between">
          <h3>{x.rest_name}</h3>
          {x.rating && (
            <span className="rating">
              <Star size={14} fill="currentColor" />
              {x.rating}
            </span>
          )}
        </div>
        <p>{x.rest_description || catName(x)}</p>
        <div className="row-between">
          <span className="muted">
            <Clock size={15} /> {x.time || [x.open_time, x.close_time].filter(Boolean).join(' – ')}
          </span>
          <Status value={x.is_open ? 'เปิดอยู่' : 'ปิดร้าน'} />
        </div>
      </div>
    </Link>
  )
}
