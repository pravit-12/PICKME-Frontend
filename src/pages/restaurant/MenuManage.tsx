import { Edit3, Plus, Search, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { catName, money, RecordData } from '../../data'
import { errorText } from '../../services/api'
import { useList, useStore } from '../../store'
import { Field, formData, Heading, Load, Media, Modal } from '../../ui'
import { useRestaurant } from './useRestaurant'

export function MenuManage() {
  const s = useStore(),
    rr = useRestaurant(),
    rest = rr.restaurant
  const r = useList(rest ? '/restaurants/' + rest.id + '/menus' : null, 'menus')
  const list = s.demo ? s.data.menus.filter((x) => x.rest_id === rest?.id) : r.items
  const [edit, setEdit] = useState<RecordData | null>(null),
    [q, setQ] = useState(''),
    [busy, setBusy] = useState(false)
  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setBusy(true)
    const f = formData(e),
      body = {
        menu_name: f.menu_name,
        menu_description: f.menu_description,
        price: Number(f.price),
        stock: Number(f.stock),
        menu_cate_name: f.category,
        status: f.status === 'on',
        options: [],
        images: edit?.images || [],
      }
    try {
      if (s.demo)
        s.setData((d) => ({
          ...d,
          menus: [
            ...d.menus.filter((x) => x.id !== edit?.id),
            {
              ...edit,
              ...body,
              id: edit?.id || Date.now(),
              rest_id: rest?.id,
              category: { menu_cate_name: f.category },
              emoji: edit?.emoji || '🍽️',
              tone: edit?.tone || 'pink',
            },
          ],
        }))
      else await s.mutate(edit?.id ? 'PUT' : 'POST', '/menus/' + (edit?.id || rest?.id), body)
      setEdit(null)
      s.toast('บันทึกเมนูแล้ว')
    } catch (e) {
      s.toast(errorText(e))
    } finally {
      setBusy(false)
    }
  }
  async function change(x: RecordData, remove = false) {
    if (remove && !confirm('ลบเมนูนี้?')) return
    try {
      if (s.demo)
        s.setData((d) => ({
          ...d,
          menus: remove
            ? d.menus.filter((m) => m.id !== x.id)
            : d.menus.map((m) => (m.id === x.id ? { ...m, status: !m.status } : m)),
        }))
      else
        await s.mutate(
          remove ? 'DELETE' : 'PUT',
          '/menus/' + x.id + (remove ? '' : '/status'),
          remove ? undefined : { status: !x.status },
        )
      s.toast('อัปเดตเมนูแล้ว')
    } catch (e) {
      s.toast(errorText(e))
    }
  }
  return (
    <>
      <Heading title="จัดการเมนูอาหาร" subtitle={rest?.rest_name}>
        <button className="primary" disabled={!rest} onClick={() => setEdit({ status: true })}>
          <Plus size={18} /> เพิ่มเมนู
        </button>
      </Heading>
      <Load {...rr} />
      <Load {...r} />
      <div className="searchbox">
        <Search size={18} />
        <input placeholder="ค้นหาเมนู" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <div className="panel table-wrap">
        <table>
          <thead>
            <tr>
              <th>เมนู</th>
              <th>หมวดหมู่</th>
              <th>ราคา</th>
              <th>คงเหลือ</th>
              <th>สถานะ</th>
              <th>จัดการ</th>
            </tr>
          </thead>
          <tbody>
            {list
              .filter((x) => x.menu_name.toLowerCase().includes(q.toLowerCase()))
              .map((x) => (
                <tr key={x.id}>
                  <td>
                    <div className="table-food">
                      <Media item={x} />
                      <b>{x.menu_name}</b>
                    </div>
                  </td>
                  <td>{catName(x)}</td>
                  <td>{money(x.price)}</td>
                  <td>{x.stock}</td>
                  <td>
                    <button
                      className={'toggle ' + (x.status ? 'on' : '')}
                      onClick={() => change(x)}
                      aria-label="เปิดปิดเมนู"
                    >
                      {x.status ? 'เปิดขาย' : 'ปิดขาย'}
                    </button>
                  </td>
                  <td>
                    <div className="actions">
                      <button
                        className="icon-button"
                        onClick={() => setEdit(x)}
                        aria-label="แก้ไขเมนู"
                      >
                        <Edit3 size={18} />
                      </button>
                      <button
                        className="icon-button"
                        onClick={() => change(x, true)}
                        aria-label="ลบเมนู"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
        {!list.length && <p>ยังไม่มีเมนู</p>}
      </div>
      {edit && (
        <Modal title={edit.id ? 'แก้ไขเมนู' : 'เพิ่มเมนูอาหาร'} onClose={() => setEdit(null)}>
          <form className="form" onSubmit={save}>
            <Field label="ชื่อเมนู">
              <input name="menu_name" required defaultValue={edit.menu_name} />
            </Field>
            <Field label="รายละเอียด">
              <textarea name="menu_description" defaultValue={edit.menu_description} />
            </Field>
            <Field label="หมวดหมู่">
              <input name="category" required defaultValue={edit.id ? catName(edit) : ''} />
            </Field>
            <div className="form-grid">
              <Field label="ราคา (บาท)">
                <input
                  name="price"
                  type="number"
                  min="0"
                  step="0.01"
                  required
                  defaultValue={edit.price}
                />
              </Field>
              <Field label="สต็อก">
                <input name="stock" type="number" min="0" required defaultValue={edit.stock} />
              </Field>
            </div>
            <label>
              <input name="status" type="checkbox" defaultChecked={edit.status} /> เปิดขาย
            </label>
            <button className="primary" disabled={busy}>
              บันทึกเมนู
            </button>
          </form>
        </Modal>
      )}
    </>
  )
}
