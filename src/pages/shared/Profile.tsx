import { Bell, ChevronRight, Heart, LogOut, MapPin, Ticket, UserRound } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { errorText } from '../../services/api'
import { useStore } from '../../store'
import { Field, Heading, Modal, formData } from '../../ui'

export function Profile() {
  const s = useStore()
  const p = s.demo
    ? s.data.profile
    : {
        first_name: s.user?.firstname,
        last_name: s.user?.lastname,
        email: s.user?.email,
        phone: s.user?.phone,
        gender: s.user?.gender,
      }
  const [edit, setEdit] = useState(false),
    [busy, setBusy] = useState(false)
  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setBusy(true)
    const body = formData(e)
    try {
      if (s.demo) s.setData((d) => ({ ...d, profile: body }))
      else {
        await s.mutate('PUT', '/users/' + s.user?.id, body)
        const updated = {
          ...s.user,
          firstname: body.first_name,
          lastname: body.last_name,
          email: body.email,
          phone: body.phone,
          gender: body.gender,
        }
        s.setLogin(updated)
      }
      setEdit(false)
      s.toast('บันทึกโปรไฟล์แล้ว')
    } catch (e) {
      s.toast(errorText(e))
    } finally {
      setBusy(false)
    }
  }
  return (
    <>
      <Heading title="โปรไฟล์ของฉัน" />
      <section className="profile-banner">
        <div className="profile-avatar">
          <UserRound size={36} />
        </div>
        <div>
          <h2>
            {p.first_name} {p.last_name}
          </h2>
          <p>{p.email}</p>
        </div>
        <button className="secondary" onClick={() => setEdit(true)}>
          แก้ไขข้อมูล
        </button>
      </section>
      <section className="panel list-stack">
        {s.role === 'customer' && (
          <>
            {[
              ['/addresses', 'ที่อยู่จัดส่ง', MapPin],
              ['/favorites', 'เมนูโปรด', Heart],
              ['/coupons', 'คูปองของฉัน', Ticket],
            ].map(([path, label, Icon]: any) => (
              <Link className="profile-link" key={path} to={path}>
                <Icon size={20} />
                {label}
                <ChevronRight size={18} />
              </Link>
            ))}
          </>
        )}
        <Link className="profile-link" to="/notifications">
          <Bell size={20} /> การแจ้งเตือน
          <ChevronRight size={18} />
        </Link>
        <Link className="profile-link" onClick={s.signOut} to="/login">
          <LogOut size={20} /> ออกจากระบบ
          <ChevronRight size={18} />
        </Link>
      </section>
      {edit && (
        <Modal title="แก้ไขโปรไฟล์" onClose={() => setEdit(false)}>
          <form className="form" onSubmit={save}>
            <Field label="ชื่อ">
              <input required name="first_name" defaultValue={p.first_name} />
            </Field>
            <Field label="นามสกุล">
              <input name="last_name" defaultValue={p.last_name} />
            </Field>
            <Field label="อีเมล">
              <input required type="email" name="email" defaultValue={p.email} />
            </Field>
            <Field label="เบอร์โทร">
              <input name="phone" type="tel" defaultValue={p.phone} />
            </Field>
            <Field label="เพศ">
              <select name="gender" defaultValue={p.gender || 'OTHER'}>
                <option value="MALE">ชาย</option>
                <option value="FEMALE">หญิง</option>
                <option value="OTHER">อื่น ๆ</option>
              </select>
            </Field>
            <button className="primary" disabled={busy}>
              บันทึก
            </button>
          </form>
        </Modal>
      )}
    </>
  )
}
