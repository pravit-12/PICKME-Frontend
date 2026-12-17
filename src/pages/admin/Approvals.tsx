import { RecordData } from '../../data'
import { errorText } from '../../services/api'
import { useList, useStore } from '../../store'
import { Heading, Load, Media } from '../../ui'

export function Approvals() {
  const s = useStore(),
    r = useList('/restaurants')
  const list = s.demo ? s.data.restaurants : r.items
  async function approve(x: RecordData) {
    try {
      if (s.demo)
        s.setData((d) => ({
          ...d,
          restaurants: d.restaurants.map((r) =>
            r.id === x.id ? { ...r, approve: !r.approve } : r,
          ),
        }))
      else await s.mutate('PUT', '/restaurants/' + x.id + '/approve', { approve: !x.approve })
      s.toast('อัปเดตแล้ว')
    } catch (e) {
      s.toast(errorText(e))
    }
  }
  return (
    <>
      <Heading title="อนุมัติร้านอาหาร" />
      <Load {...r} />
      <div className="list-stack">
        {list.map((x) => (
          <div className="panel row-between" key={x.id}>
            <Media item={x} />
            <div className="grow">
              <h3>{x.rest_name}</h3>
              <p>{x.rest_address}</p>
            </div>
            <button className="secondary" onClick={() => approve(x)}>
              {x.approve ? 'ถอนอนุมัติ' : 'อนุมัติ'}
            </button>
          </div>
        ))}
      </div>
    </>
  )
}
