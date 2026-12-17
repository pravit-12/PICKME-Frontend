import { Camera, MapPin, Navigation, Phone, Store as StoreIcon } from 'lucide-react'
import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { RecordData } from '../../data'
import { useResource, useStore } from '../../store'
import { Empty, Field, Heading, Load, MoneyLine, Section, Status } from '../../ui'

export function RiderDetail() {
  const s = useStore(),
    nav = useNavigate(),
    { id } = useParams()
  const isJob = window.location.pathname.startsWith('/job/')
  const d = s.demo ? s.data.deliveries.find((x) => x.id === Number(id)) : null
  const o = s.demo ? s.data.orders.find((o) => o.id === (isJob ? Number(id) : d?.order_id)) : null
  const remote = useResource(!isJob ? '/deliveries/' + id : null, 'delivery')
  const [proof, setProof] = useState(''),
    [busy, setBusy] = useState(false)
  function accept() {
    if (!o || busy || o.order_status !== 'Ready') return
    setBusy(true)
    const did = Date.now()
    s.setData((prev) => ({
      ...prev,
      deliveries: [
        { id: did, order_id: o.id, delivery_status: 'ASSIGNED', fee: o.delivery_fee || 25 },
        ...prev.deliveries,
      ],
      orders: prev.orders.map((x) => (x.id === o.id ? { ...x, order_status: 'Delivering' } : x)),
    }))
    setBusy(false)
    nav('/delivery/' + did)
  }
  async function update(status: string) {
    if (!d || !o || busy) return
    setBusy(true)
    s.setData((prev) => ({
      ...prev,
      deliveries: prev.deliveries.map((x) =>
        x.id === d.id ? { ...x, delivery_status: status, proof: !!proof } : x,
      ),
      orders: prev.orders.map((x) =>
        x.id === o.id
          ? {
              ...x,
              order_status:
                status === 'DELIVERED'
                  ? 'Completed'
                  : status === 'CANCELLED'
                    ? 'Ready'
                    : 'Delivering',
            }
          : x,
      ),
    }))
    setBusy(false)
    s.toast('อัปเดตสถานะจัดส่งแล้ว')
  }
  const dd = s.demo ? d : remote.data
  const oo = s.demo ? o : dd?.order
  return (
    <>
      <Heading title={oo ? 'รายละเอียดงาน #' + oo.order_number : 'รายละเอียดงาน'} back />
      <Load {...remote} />
      {oo ? (
        <div className="split">
          <div className="list-stack">
            <section className="panel">
              <div className="row-between">
                <h2>ร้านอาหาร</h2>
                <Status value={dd?.delivery_status || 'งานใหม่'} />
              </div>
              <h3>{oo.restaurant?.rest_name}</h3>
              <p>{oo.restaurant?.rest_address}</p>
              <h2>ลูกค้า</h2>
              <p>{oo.address?.receiver_name}</p>
              <p>
                <MapPin size={17} /> {oo.address?.address}
              </p>
              {oo.address?.phone && (
                <a className="secondary" href={'tel:' + oo.address.phone}>
                  <Phone size={16} /> โทรหาลูกค้า
                </a>
              )}
            </section>
            <section className="panel">
              <Section title="อาหารที่ต้องจัดส่ง" />
              {(oo.menu_items || []).map((x: RecordData, i: number) => (
                <MoneyLine
                  key={i}
                  label={x.quantity + ' × ' + (x.menu_items?.menu_name || 'อาหาร')}
                  value={Number(x.price) * x.quantity}
                />
              ))}
            </section>
            <section className="panel">
              <h2>เส้นทางจัดส่ง</h2>
              {s.demo && (
                <div className="map-schematic">
                  <div className="map-road a" />
                  <div className="map-road b" />
                  <div className="map-road c" />
                  <span className="map-pin start">
                    <StoreIcon /> ร้าน
                  </span>
                  <span className="map-pin end">
                    <MapPin /> ลูกค้า
                  </span>
                  <div className="map-route" />
                  <small>ภาพจำลองเส้นทาง ไม่ใช่แผนที่จริง</small>
                </div>
              )}
              {!s.demo && oo.address?.latitude != null && oo.address?.longitude != null && (
                <a
                  className="secondary"
                  target="_blank"
                  rel="noreferrer"
                  href={
                    'https://www.google.com/maps/dir/?api=1&destination=' +
                    encodeURIComponent(oo.address.latitude + ',' + oo.address.longitude)
                  }
                >
                  <Navigation size={18} /> เปิดแผนที่นำทาง
                </a>
              )}
            </section>
          </div>
          <section className="panel summary">
            <Section title="ขั้นตอนการจัดส่ง" />
            {['ASSIGNED', 'PICKED_UP', 'DELIVERED'].map((t, i) => (
              <div
                className={
                  'timeline-item ' +
                  (['ASSIGNED', 'PICKED_UP', 'DELIVERED'].indexOf(dd?.delivery_status) >= i
                    ? 'done'
                    : '')
                }
                key={t}
              >
                <span>{i + 1}</span>
                <b>{['รับงาน', 'รับอาหารจากร้าน', 'ส่งอาหารถึงลูกค้า'][i]}</b>
              </div>
            ))}
            {s.demo ? (
              isJob ? (
                <button
                  className="primary full"
                  disabled={busy || !s.data.riderOnline}
                  onClick={accept}
                >
                  รับงานนี้
                </button>
              ) : dd?.delivery_status === 'ASSIGNED' ? (
                <>
                  <button className="primary full" onClick={() => update('PICKED_UP')}>
                    ยืนยันรับอาหาร
                  </button>
                  <button className="secondary full" onClick={() => update('CANCELLED')}>
                    คืนงาน
                  </button>
                </>
              ) : dd?.delivery_status === 'PICKED_UP' ? (
                <>
                  <Field label="แนบภาพหลักฐาน (ทดลอง)">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const f = e.target.files?.[0]
                        setProof(f?.name || '')
                      }}
                    />
                  </Field>
                  {proof && (
                    <p>
                      <Camera size={16} /> {proof}
                    </p>
                  )}
                  <button className="primary full" onClick={() => update('DELIVERED')}>
                    ส่งอาหารสำเร็จ
                  </button>
                </>
              ) : (
                <Status value={dd?.delivery_status} />
              )
            ) : (
              <div className="notice">การเปลี่ยนสถานะและอัปโหลดหลักฐานจริงรอทีม API ปรับเส้นทางและสิทธิ์</div>
            )}
          </section>
        </div>
      ) : (
        !remote.loading && <Empty title="ไม่พบงาน" />
      )}
    </>
  )
}
