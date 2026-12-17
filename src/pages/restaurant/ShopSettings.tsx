import { useState } from 'react'
import { errorText } from '../../services/api'
import { useStore } from '../../store'
import { Empty, Field, formData, Heading, Load } from '../../ui'
import { useRestaurant } from './useRestaurant'

export function ShopSettings() {
  const s = useStore(),
    r = useRestaurant(),
    x = r.restaurant
  const [busy, setBusy] = useState(false)
  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setBusy(true)
    const f = formData(e)
    try {
      if (s.demo)
        s.setData((d) => ({
          ...d,
          restaurants: d.restaurants.map((r) =>
            r.id === x?.id
              ? {
                  ...r,
                  rest_name: f.name,
                  rest_description: f.description,
                  rest_address: f.address,
                  open_time: f.open,
                  close_time: f.close,
                }
              : r,
          ),
        }))
      else if (x)
        await s.mutate('PUT', '/restaurants/' + x.id, {
          ...f,
          latitude: Number(f.latitude),
          longitude: Number(f.longitude),
        })
      s.toast('บันทึกข้อมูลร้านแล้ว')
    } catch (e) {
      s.toast(errorText(e))
    } finally {
      setBusy(false)
    }
  }
  async function toggle() {
    try {
      if (s.demo)
        s.setData((d) => ({
          ...d,
          restaurants: d.restaurants.map((r) =>
            r.id === x?.id ? { ...r, is_open: !r.is_open } : r,
          ),
        }))
      else
        await s.mutate('PUT', '/restaurants/' + x?.id + '/status', {
          status: x?.rest_status === 'OPEN' ? 'CLOSED' : 'OPEN',
        })
      s.toast('อัปเดตสถานะร้านแล้ว')
    } catch (e) {
      s.toast(errorText(e))
    }
  }
  return (
    <>
      <Heading title="ตั้งค่าร้านอาหาร" />
      <Load {...r} />
      {x ? (
        <section className="panel">
          <div className="row-between">
            <h2>{x.rest_name}</h2>
            <button className="secondary" onClick={toggle}>
              {x.is_open ? 'ปิดร้าน' : 'เปิดร้าน'}
            </button>
          </div>
          <form className="form" key={x.id} onSubmit={save}>
            <Field label="ชื่อร้าน">
              <input name="name" defaultValue={x.rest_name} required />
            </Field>
            <Field label="คำอธิบาย">
              <textarea name="description" defaultValue={x.rest_description} />
            </Field>
            <Field label="ที่อยู่">
              <textarea name="address" defaultValue={x.rest_address} />
            </Field>
            <div className="form-grid">
              <Field label="เวลาเปิด">
                <input type="time" name="open" defaultValue={x.open_time} required />
              </Field>
              <Field label="เวลาปิด">
                <input type="time" name="close" defaultValue={x.close_time} required />
              </Field>
            </div>
            {!s.demo && (
              <div className="form-grid">
                <Field label="ละติจูด">
                  <input
                    type="number"
                    step="any"
                    name="latitude"
                    defaultValue={x.latitude}
                    required
                  />
                </Field>
                <Field label="ลองจิจูด">
                  <input
                    type="number"
                    step="any"
                    name="longitude"
                    defaultValue={x.longitude}
                    required
                  />
                </Field>
              </div>
            )}
            <button className="primary" disabled={busy}>
              บันทึกข้อมูลร้าน
            </button>
          </form>
        </section>
      ) : (
        !r.loading && <Empty title="ไม่พบร้านของบัญชีนี้" />
      )}
    </>
  )
}
