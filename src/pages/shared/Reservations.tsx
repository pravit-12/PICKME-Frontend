import { CalendarDays, Plus } from 'lucide-react'
import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { RecordData, date } from '../../data'
import { errorText } from '../../services/api'
import { verifiedPrivateLists } from '../../services/features'
import { useList, useStore } from '../../store'
import { Empty, Field, Heading, Load, Modal, Status, formData } from '../../ui'

export function Reservations() {
  const s = useStore(),
    r = useList(verifiedPrivateLists() ? '/reservations' : null),
    rr = useList('/restaurants')
  const [params] = useSearchParams()
  const available = s.demo || verifiedPrivateLists()
  const [open, setOpen] = useState(available && params.has('restaurant')),
    [rest, setRest] = useState(Number(params.get('restaurant')) || 0),
    [busy, setBusy] = useState(false),
    [guest, setGuest] = useState(2)
  const restaurants = s.demo ? s.data.restaurants : rr.items.filter((x) => x.approve)
  const tables = useList(open && rest ? '/restaurants/' + rest + '/table' : null)
  const ts = s.demo
    ? [
        { id: 1, table_number: 'T01', capacity: 2, status: 'AVAILABLE' },
        { id: 2, table_number: 'T02', capacity: 4, status: 'AVAILABLE' },
        { id: 3, table_number: 'T03', capacity: 6, status: 'AVAILABLE' },
      ]
    : tables.items
  const list = s.demo
    ? s.data.reservations
    : r.items.filter((x) =>
        s.role === 'customer'
          ? x.user_id === s.user?.id
          : rr.items.some((z) => z.user_id === s.user?.id && x.rest_id === z.id),
      )
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setBusy(true)
    const f = formData(e)
    const body = {
      rest_id: rest,
      table_id: Number(f.table_id),
      reservation_date: new Date(String(f.reservation_date)).toISOString(),
      guests: Number(f.guests),
      note: f.note,
    }
    try {
      if (!rest || !body.table_id || new Date(body.reservation_date).getTime() <= Date.now())
        throw new Error('โปรดเลือกร้าน โต๊ะ และเวลาในอนาคต')
      if (s.demo) {
        const table = ts.find((t) => t.id === body.table_id)
        if (
          s.data.reservations.some(
            (x) =>
              x.rest_id === rest &&
              x.table_id === body.table_id &&
              x.status === 'CONFIRMED' &&
              Math.abs(
                new Date(x.reservation_date).getTime() - new Date(body.reservation_date).getTime(),
              ) < 3600000,
          )
        )
          throw new Error('โต๊ะนี้มีรายการจองในช่วงเวลาเดียวกัน')
        s.setData((d) => ({
          ...d,
          reservations: [
            {
              ...body,
              id: Date.now(),
              status: 'CONFIRMED',
              restaurant: restaurants.find((x) => x.id === rest),
              table,
            },
            ...d.reservations,
          ],
        }))
      } else await s.mutate('POST', '/reservations', body)
      setOpen(false)
      s.toast('จองโต๊ะสำเร็จ')
    } catch (e) {
      s.toast(errorText(e))
    } finally {
      setBusy(false)
    }
  }
  async function update(x: RecordData, status: string) {
    try {
      if (s.demo)
        s.setData((d) => ({
          ...d,
          reservations: d.reservations.map((r) => (r.id === x.id ? { ...r, status } : r)),
        }))
      else if (s.role === 'customer') await s.mutate('DELETE', '/reservations/' + x.id)
      else await s.mutate('PUT', '/reservations/' + x.id + '/status', { status })
      s.toast('อัปเดตรายการจองแล้ว')
    } catch (e) {
      s.toast(errorText(e))
    }
  }
  return (
    <>
      <Heading
        title={s.role === 'customer' ? 'จองโต๊ะ' : 'จัดการคิวและการจอง'}
        subtitle="เลือกวัน เวลา และจำนวนที่นั่ง"
      >
        {s.role === 'customer' && (
          <button className="primary" disabled={!available} onClick={() => setOpen(true)}>
            <Plus size={18} /> จองโต๊ะใหม่
          </button>
        )}
      </Heading>
      <Load {...r} />
      {!available && (
        <div className="notice">
          รอทีม Backend ยืนยัน API การจองโต๊ะและเจ้าของรายการ (ดู API-NOTES.md)
        </div>
      )}
      {!list.length ? (
        <Empty title="ยังไม่มีการจอง" description="รายการจองจะแสดงในหน้านี้" />
      ) : (
        <div className="list-stack">
          {list.map((x) => (
            <div className="panel" key={x.id}>
              <div className="row-between">
                <div className="order-icon">
                  <CalendarDays />
                </div>
                <div className="grow">
                  <h3>{x.restaurant?.rest_name || 'ร้านอาหาร'}</h3>
                  <p>
                    {date(x.reservation_date)} · {x.guests} คน · โต๊ะ{' '}
                    {x.table?.table_number || x.table_id}
                  </p>
                  <p>{x.note}</p>
                </div>
                <Status value={x.status} />
              </div>
              {!['CANCELLED', 'COMPLETED', 'REJECTED', 'NO_SHOW'].includes(x.status) && (
                <div className="actions">
                  {s.role === 'restaurant' && (
                    <button className="primary" onClick={() => update(x, 'COMPLETED')}>
                      เช็กอิน / จบการจอง
                    </button>
                  )}
                  <button
                    className="secondary"
                    onClick={() => {
                      if (confirm('ยกเลิกรายการจอง?')) update(x, 'CANCELLED')
                    }}
                  >
                    ยกเลิก
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
      {open && (
        <Modal title="จองโต๊ะอาหาร" onClose={() => setOpen(false)}>
          <form className="form" onSubmit={submit}>
            <Field label="เลือกร้านอาหาร">
              <select required value={rest || ''} onChange={(e) => setRest(Number(e.target.value))}>
                <option value="">เลือกร้าน</option>
                {restaurants.map((x) => (
                  <option key={x.id} value={x.id}>
                    {x.rest_name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="จำนวนลูกค้า">
              <input
                name="guests"
                type="number"
                min="1"
                max="20"
                value={guest}
                onChange={(e) => setGuest(Number(e.target.value))}
                required
              />
            </Field>
            <Load {...tables} />
            <Field label="โต๊ะ">
              <select key={rest + '-' + guest} required name="table_id" disabled={!rest}>
                <option value="">เลือกโต๊ะ</option>
                {ts
                  .filter((t) => t.capacity >= guest && t.status === 'AVAILABLE')
                  .map((t) => (
                    <option value={t.id} key={t.id}>
                      โต๊ะ {t.table_number || t.id} · {t.capacity} ที่นั่ง
                    </option>
                  ))}
              </select>
            </Field>
            <Field label="วันและเวลา">
              <input name="reservation_date" type="datetime-local" required />
            </Field>
            <Field label="หมายเหตุ">
              <textarea name="note" />
            </Field>
            <button className="primary" disabled={busy}>
              ยืนยันการจอง
            </button>
          </form>
        </Modal>
      )}
    </>
  )
}
