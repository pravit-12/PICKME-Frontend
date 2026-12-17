import { useState } from 'react'
import { errorText } from '../../services/api'
import { useResource, useStore } from '../../store'
import { Field, formData, Heading, Load } from '../../ui'

export function Platform() {
  const s = useStore(),
    r = useResource('/platform-settings', 'settings')
  const [busy, setBusy] = useState(false)
  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setBusy(true)
    const commission = Number(formData(e).commission_percent)
    try {
      if (s.demo) s.setData((d) => ({ ...d, commission }))
      else await s.mutate('PUT', '/platform-settings', { commission_percent: commission })
      s.toast('บันทึกแล้ว')
    } catch (e) {
      s.toast(errorText(e))
    } finally {
      setBusy(false)
    }
  }
  return (
    <>
      <Heading title="ตั้งค่าแพลตฟอร์ม" />
      <Load {...r} />
      <section className="panel">
        <form className="form" key={String(r.data?.commission_percent)} onSubmit={save}>
          <Field label="ค่าคอมมิชชัน (%)">
            <input
              type="number"
              min="0"
              max="100"
              step=".01"
              name="commission_percent"
              defaultValue={s.demo ? s.data.commission : r.data?.commission_percent}
              required
            />
          </Field>
          <button className="primary" disabled={busy}>
            บันทึกการตั้งค่า
          </button>
        </form>
      </section>
    </>
  )
}
