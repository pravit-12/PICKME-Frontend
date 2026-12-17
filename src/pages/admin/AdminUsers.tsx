import { Search } from 'lucide-react'
import { useState } from 'react'
import { RecordData } from '../../data'
import { errorText } from '../../services/api'
import { verifiedPrivateLists } from '../../services/features'
import { useList, useStore } from '../../store'
import { Heading, Load } from '../../ui'

export function AdminUsers() {
  const s = useStore(),
    r = useList(verifiedPrivateLists() ? '/users' : null)
  const list = s.demo ? s.data.users : r.items
  const [q, setQ] = useState('')
  async function toggle(x: RecordData) {
    try {
      if (s.demo)
        s.setData((d) => ({
          ...d,
          users: d.users.map((u) => (u.id === x.id ? { ...u, user_status: !u.user_status } : u)),
        }))
      else await s.mutate('PATCH', '/change-status/' + x.id, { status: !x.user_status })
      s.toast('อัปเดตผู้ใช้แล้ว')
    } catch (e) {
      s.toast(errorText(e))
    }
  }
  return (
    <>
      <Heading title="จัดการผู้ใช้งาน" />
      <Load {...r} />
      {!s.demo && !verifiedPrivateLists() && (
        <div className="notice">เปิดให้ใช้เมื่อทีม Backend ตรวจสอบสิทธิ์ Admin และข้อมูลตอบกลับแล้ว</div>
      )}
      <div className="searchbox">
        <Search />
        <input placeholder="ค้นหาชื่อหรืออีเมล" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <section className="panel table-wrap">
        <table>
          <thead>
            <tr>
              <th>ชื่อ</th>
              <th>อีเมล</th>
              <th>บทบาท</th>
              <th>สถานะบัญชี</th>
            </tr>
          </thead>
          <tbody>
            {list
              .filter((x) =>
                [x.first_name, x.last_name, x.email]
                  .join(' ')
                  .toLowerCase()
                  .includes(q.toLowerCase()),
              )
              .map((x) => (
                <tr key={x.id}>
                  <td>
                    {x.first_name} {x.last_name}
                  </td>
                  <td>{x.email}</td>
                  <td>{x.role}</td>
                  <td>
                    <button
                      className={'toggle ' + (x.user_status ? 'on' : '')}
                      onClick={() => toggle(x)}
                    >
                      {x.user_status ? 'เปิดใช้งาน' : 'ระงับ'}
                    </button>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </section>
    </>
  )
}
