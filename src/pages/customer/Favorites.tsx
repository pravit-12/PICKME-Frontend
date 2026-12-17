import { Heart } from 'lucide-react'
import { Link } from 'react-router-dom'
import { RecordData, money } from '../../data'
import { errorText } from '../../services/api'
import { useList, useStore } from '../../store'
import { Empty, Heading, Load, Media } from '../../ui'

export function Favorites() {
  const s = useStore(),
    r = useList('/favorites/menus', 'favorites')
  const list = s.demo
    ? s.data.menus.filter((m) => s.data.favorites.includes(m.id))
    : r.items.map((x) => x.menu_items || x.menu_item || x.menu || x)
  async function remove(x: RecordData) {
    try {
      if (s.demo) s.setData((d) => ({ ...d, favorites: d.favorites.filter((i) => i !== x.id) }))
      else await s.mutate('POST', '/favorites/menus', { menu_id: x.id })
      s.toast('นำออกจากรายการโปรดแล้ว')
    } catch (e) {
      s.toast(errorText(e))
    }
  }
  return (
    <>
      <Heading title="เมนูโปรด" back />
      <Load {...r} />
      {!list.length ? (
        <Empty title="ยังไม่มีเมนูโปรด">
          <Link className="primary" to="/restaurants">
            สำรวจร้านอาหาร
          </Link>
        </Empty>
      ) : (
        <div className="menu-grid">
          {list.map((x) => (
            <div className="menu-card" key={x.id}>
              <Media item={x} />
              <div className="menu-info">
                <h3>{x.menu_name}</h3>
                <b>{money(x.price)}</b>
                <div className="row-between">
                  <Link to={'/restaurants/' + x.rest_id}>ดูเมนู</Link>
                  <button
                    className="icon-button"
                    aria-label="นำออกจากรายการโปรด"
                    onClick={() => remove(x)}
                  >
                    <Heart fill="#ee4b89" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  )
}
