import { MapPin, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { RecordData } from '../../data'
import { errorText } from '../../services/api'
import { verifiedPrivateLists } from '../../services/features'
import { useList, useStore } from '../../store'
import { Empty, Field, Heading, Load, Modal, Status, formData } from '../../ui'

export function Addresses() {
  const s = useStore(),
    r = useList(verifiedPrivateLists() ? '/user/address' : null)
  const available = s.demo || verifiedPrivateLists()
  const addresses = s.demo
    ? s.data.addresses
    : r.items.filter((x) => Number(x.user_id) === s.user?.id)
  const [edit, setEdit] = useState<RecordData | null>(null),
    [busy, setBusy] = useState(false)
  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setBusy(true)
    const f = formData(e)
    const body = {
      ...f,
      latitude: f.latitude === '' ? undefined : Number(f.latitude),
      longitude: f.longitude === '' ? undefined : Number(f.longitude),
      is_default: f.is_default === 'on',
    }
    try {
      if (s.demo)
        s.setData((d) => ({
          ...d,
          addresses: [
            ...d.addresses
              .filter((x) => x.id !== edit?.id)
              .map((x) => (body.is_default ? { ...x, is_default: false } : x)),
            { ...body, id: edit?.id || Date.now() },
          ],
        }))
      else
        await s.mutate(
          edit?.id ? 'PUT' : 'POST',
          '/user/address' + (edit?.id ? '/' + edit.id : ''),
          body,
        )
      setEdit(null)
      s.toast('บันทึกที่อยู่แล้ว')
    } catch (err) {
      s.toast(errorText(err))
    } finally {
      setBusy(false)
    }
  }
  async function remove(id: number) {
    if (!confirm('ลบที่อยู่นี้?')) return
    try {
      if (s.demo) s.setData((d) => ({ ...d, addresses: d.addresses.filter((x) => x.id !== id) }))
      else await s.mutate('DELETE', '/user/address/' + id)
      s.toast('ลบแล้ว')
    } catch (e) {
      s.toast(errorText(e))
    }
  }
  return (
    <>
      <Heading title="ที่อยู่จัดส่ง" back>
        <button className="primary" disabled={!available} onClick={() => setEdit({})}>
          <Plus size={18} /> เพิ่มที่อยู่
        </button>
      </Heading>
      <Load {...r} />
      {!available && <div className="notice">รอทีม Backend ยืนยัน API ที่อยู่ส่วนตัว (ดู API-NOTES.md)</div>}
      <div className="list-stack">
        {addresses.map((a) => (
          <div className="panel row-between" key={a.id}>
            <MapPin className="pink-icon" />
            <div className="grow">
              <h3>
                {a.receiver_name} {a.is_default && <Status value="ค่าเริ่มต้น" />}
              </h3>
              <p>
                {a.phone} · {a.address}
              </p>
            </div>
            <button className="secondary" onClick={() => setEdit(a)}>
              แก้ไข
            </button>
            <button className="icon-button" onClick={() => remove(a.id)} aria-label="ลบที่อยู่">
              <Trash2 size={18} />
            </button>
          </div>
        ))}
      </div>
      {available && !addresses.length && <Empty title="ยังไม่มีที่อยู่" />}
      {edit && (
        <Modal title={edit.id ? 'แก้ไขที่อยู่' : 'เพิ่มที่อยู่'} onClose={() => setEdit(null)}>
          <form onSubmit={save} className="form">
            <Field label="ชื่อผู้รับ">
              <input required name="receiver_name" defaultValue={edit.receiver_name} />
            </Field>
            <Field label="เบอร์โทรศัพท์">
              <input required name="phone" type="tel" defaultValue={edit.phone} />
            </Field>
            <Field label="ที่อยู่">
              <textarea required name="address" defaultValue={edit.address} />
            </Field>
            <div className="form-grid">
              <Field label="ละติจูด">
                <input
                  name="latitude"
                  type="number"
                  step="any"
                  min="-90"
                  max="90"
                  defaultValue={edit.latitude}
                />
              </Field>
              <Field label="ลองจิจูด">
                <input
                  name="longitude"
                  type="number"
                  step="any"
                  min="-180"
                  max="180"
                  defaultValue={edit.longitude}
                />
              </Field>
            </div>
            <button
              type="button"
              className="secondary"
              onClick={(e) => {
                const form = e.currentTarget.form
                if (!form || !navigator.geolocation) return
                s.toast('กำลังขอพิกัด…')
                navigator.geolocation.getCurrentPosition(
                  (p) => {
                    ;(form.elements.namedItem('latitude') as HTMLInputElement).value = String(
                      p.coords.latitude,
                    )
                    ;(form.elements.namedItem('longitude') as HTMLInputElement).value = String(
                      p.coords.longitude,
                    )
                  },
                  () => s.toast('ไม่สามารถอ่านพิกัดได้'),
                )
              }}
            >
              ใช้ตำแหน่งปัจจุบัน
            </button>
            <Field label="หมายเหตุ">
              <input name="note" defaultValue={edit.note} />
            </Field>
            <label>
              <input type="checkbox" name="is_default" defaultChecked={edit.is_default} />{' '}
              ตั้งเป็นที่อยู่หลัก
            </label>
            <button className="primary" disabled={busy}>
              บันทึกที่อยู่
            </button>
          </form>
        </Modal>
      )}
    </>
  )
}
