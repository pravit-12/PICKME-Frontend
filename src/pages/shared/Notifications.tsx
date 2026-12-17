import { Bell, Check, Trash2 } from 'lucide-react'
import { date } from '../../data'
import { errorText } from '../../services/api'
import { useList, useStore } from '../../store'
import { Empty, Heading, Load } from '../../ui'

export function Notifications() {
  const s = useStore(),
    r = useList('/notification', 'notifications')
  const list = s.demo ? s.data.notifications : r.items
  async function read(id?: number) {
    try {
      if (s.demo)
        s.setData((d) => ({
          ...d,
          notifications: d.notifications.map((x) =>
            !id || x.id === id ? { ...x, is_read: true } : x,
          ),
        }))
      else await s.mutate('PATCH', id ? '/notification/' + id + '/read' : '/notification/read-all')
    } catch (e) {
      s.toast(errorText(e))
    }
  }
  async function del(id: number) {
    try {
      if (s.demo)
        s.setData((d) => ({ ...d, notifications: d.notifications.filter((x) => x.id !== id) }))
      else await s.mutate('DELETE', '/notification/' + id)
    } catch (e) {
      s.toast(errorText(e))
    }
  }
  return (
    <>
      <Heading title="การแจ้งเตือน">
        <button className="secondary" onClick={() => read()}>
          <Check size={16} /> อ่านทั้งหมด
        </button>
      </Heading>
      <Load {...r} />
      {!list.length ? (
        <Empty title="ไม่มีการแจ้งเตือน" />
      ) : (
        <div className="list-stack">
          {list.map((x) => (
            <div className={'panel notification-row ' + (!x.is_read ? 'unread' : '')} key={x.id}>
              <Bell className="pink-icon" />
              <button className="notification-content grow" onClick={() => read(x.id)}>
                <h3>{x.title}</h3>
                <p>{x.message}</p>
                <small>{date(x.created_at)}</small>
              </button>
              <button className="icon-button" onClick={() => del(x.id)} aria-label="ลบการแจ้งเตือน">
                <Trash2 size={18} />
              </button>
            </div>
          ))}
        </div>
      )}
    </>
  )
}
