import { Plus, Ticket, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { money, RecordData } from '../../data'
import { errorText } from '../../services/api'
import { useList, useStore } from '../../store'
import { Empty, Field, formData, Heading, Load, Modal } from '../../ui'
import { useRestaurant } from './useRestaurant'

export function PromotionsManage() {
  const s = useStore(),
    rr = useRestaurant(),
    rest = rr.restaurant,
    r = useList(rest ? '/promotions?rest_id=' + rest.id : null, 'promotions')
  const list = s.demo ? s.data.promotions.filter((x) => x.rest_id === rest?.id) : r.items
  const [edit, setEdit] = useState<RecordData | null>(null),
    [busy, setBusy] = useState(false)
  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setBusy(true)
    const f = formData(e),
      body = {
        ...f,
        discount_value: Number(f.discount_value),
        minimum_order: Number(f.minimum_order),
        max_discount: Number(f.max_discount),
        usage_limit: Number(f.usage_limit),
        start_date: new Date(String(f.start_date)).toISOString(),
        end_date: new Date(String(f.end_date)).toISOString(),
        status: f.status === 'on',
      }
    try {
      if (s.demo)
        s.setData((d) => ({
          ...d,
          promotions: [
            ...d.promotions.filter((x) => x.id !== edit?.id),
            { ...edit, ...body, id: edit?.id || Date.now(), rest_id: rest?.id },
          ],
        }))
      else
        await s.mutate(
          edit?.id ? 'PUT' : 'POST',
          '/promotions' + (edit?.id ? '/' + edit.id : ''),
          body,
        )
      setEdit(null)
      s.toast('บันทึกโปรโมชันแล้ว')
    } catch (e) {
      s.toast(errorText(e))
    } finally {
      setBusy(false)
    }
  }
  async function del(x: RecordData) {
    if (!confirm('ลบโปรโมชันนี้?')) return
    try {
      if (s.demo)
        s.setData((d) => ({ ...d, promotions: d.promotions.filter((p) => p.id !== x.id) }))
      else await s.mutate('DELETE', '/promotions/' + x.id)
      s.toast('ลบแล้ว')
    } catch (e) {
      s.toast(errorText(e))
    }
  }
  return (
    <>
      <Heading title="จัดการโปรโมชัน">
        <button className="primary" disabled={!rest} onClick={() => setEdit({ status: true })}>
          <Plus size={18} /> เพิ่มโปรโมชัน
        </button>
      </Heading>
      <Load {...r} />
      <div className="list-stack">
        {list.map((x) => (
          <div className="panel coupon" key={x.id}>
            <Ticket size={30} />
            <div className="grow">
              <h3>{x.promotion_name}</h3>
              <p>
                ลด {x.discount_value}
                {x.promotion_type === 'PERCENT' ? '%' : ' บาท'} · ขั้นต่ำ {money(x.minimum_order)}
              </p>
            </div>
            <button className="secondary" onClick={() => setEdit(x)}>
              แก้ไข
            </button>
            <button className="icon-button" aria-label="ลบ" onClick={() => del(x)}>
              <Trash2 size={18} />
            </button>
          </div>
        ))}
      </div>
      {!list.length && <Empty />}
      {edit && (
        <Modal title="รายละเอียดโปรโมชัน" onClose={() => setEdit(null)}>
          <form className="form" onSubmit={save}>
            <Field label="ชื่อโปรโมชัน">
              <input name="promotion_name" required defaultValue={edit.promotion_name} />
            </Field>
            <Field label="ชนิดส่วนลด">
              <select name="promotion_type" defaultValue={edit.promotion_type || 'PERCENT'}>
                <option value="PERCENT">เปอร์เซ็นต์</option>
                <option value="FIXED">จำนวนเงิน</option>
              </select>
            </Field>
            <div className="form-grid">
              {[
                ['discount_value', 'มูลค่าส่วนลด', 20],
                ['minimum_order', 'ยอดขั้นต่ำ', 100],
                ['max_discount', 'ส่วนลดสูงสุด', 50],
                ['usage_limit', 'จำนวนครั้ง', 100],
              ].map(([key, label, v]) => (
                <Field key={key} label={String(label)}>
                  <input
                    name={String(key)}
                    type="number"
                    min="0"
                    required
                    defaultValue={edit[String(key)] ?? v}
                  />
                </Field>
              ))}
            </div>
            <div className="form-grid">
              <Field label="เริ่ม">
                <input
                  name="start_date"
                  type="date"
                  required
                  defaultValue={
                    edit.start_date?.slice(0, 10) || new Date().toISOString().slice(0, 10)
                  }
                />
              </Field>
              <Field label="สิ้นสุด">
                <input
                  name="end_date"
                  type="date"
                  required
                  defaultValue={edit.end_date?.slice(0, 10) || ''}
                />
              </Field>
            </div>
            <label>
              <input name="status" type="checkbox" defaultChecked={edit.status} /> เปิดใช้งาน
            </label>
            <button className="primary" disabled={busy}>
              บันทึก
            </button>
          </form>
        </Modal>
      )}
    </>
  )
}
