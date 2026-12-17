import { Edit3, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { RecordData } from '../../data'
import { useStore } from '../../store'
import { Field, formData, Heading, Modal, Status } from '../../ui'

export function StaffPage() {
  const s = useStore()
  const [list, setList] = useState<RecordData[]>(() => {
    try {
      return JSON.parse(
        localStorage.getItem('delivery-demo-staff') ||
          '[{"id":1,"name":"พนักงานทดลอง","position":"รับออเดอร์","active":true}]',
      )
    } catch {
      return []
    }
  })
  const [edit, setEdit] = useState<RecordData | null>(null)
  function persist(next: RecordData[]) {
    setList(next)
    localStorage.setItem('delivery-demo-staff', JSON.stringify(next))
  }
  function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = formData(e)
    persist([
      ...list.filter((x) => x.id !== edit?.id),
      { ...f, id: edit?.id || Date.now(), active: f.active === 'on' },
    ])
    setEdit(null)
    s.toast('บันทึกพนักงานทดลองแล้ว')
  }
  return (
    <>
      <Heading title="พนักงานร้าน" subtitle="จัดการข้อมูลพนักงาน">
        {s.demo && (
          <button className="primary" onClick={() => setEdit({ active: true })}>
            <Plus size={17} /> เพิ่มพนักงาน
          </button>
        )}
      </Heading>
      {!s.demo ? (
        <div className="notice">
          API ของทีมยังไม่มีระบบบัญชีพนักงานแยกจากบัญชีเจ้าของร้าน หน้านี้เปิดให้ทดลองใน Demo เท่านั้น
        </div>
      ) : (
        <>
          <div className="panel table-wrap">
            <table>
              <thead>
                <tr>
                  <th>ชื่อพนักงาน</th>
                  <th>ตำแหน่ง</th>
                  <th>สถานะ</th>
                  <th>จัดการ</th>
                </tr>
              </thead>
              <tbody>
                {list.map((x) => (
                  <tr key={x.id}>
                    <td>{x.name}</td>
                    <td>{x.position}</td>
                    <td>
                      <Status value={x.active ? 'ONLINE' : 'OFFLINE'} />
                    </td>
                    <td>
                      <div className="actions">
                        <button
                          className="icon-button"
                          aria-label="แก้ไข"
                          onClick={() => setEdit(x)}
                        >
                          <Edit3 size={17} />
                        </button>
                        <button
                          className="icon-button"
                          aria-label="ลบ"
                          onClick={() => {
                            if (confirm('ลบพนักงานทดลอง?'))
                              persist(list.filter((y) => y.id !== x.id))
                          }}
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {edit && (
            <Modal title="ข้อมูลพนักงานทดลอง" onClose={() => setEdit(null)}>
              <form className="form" onSubmit={save}>
                <Field label="ชื่อ">
                  <input name="name" required defaultValue={edit.name} />
                </Field>
                <Field label="ตำแหน่ง">
                  <select name="position" defaultValue={edit.position || 'รับออเดอร์'}>
                    <option>รับออเดอร์</option>
                    <option>ครัว</option>
                    <option>แคชเชียร์</option>
                  </select>
                </Field>
                <label>
                  <input type="checkbox" name="active" defaultChecked={edit.active} /> เปิดใช้งาน
                </label>
                <button className="primary">บันทึก</button>
              </form>
            </Modal>
          )}
        </>
      )}
    </>
  )
}
