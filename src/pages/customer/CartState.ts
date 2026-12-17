import { RecordData } from '../../data'
import { errorText } from '../../services/api'
import { normalizeCart } from '../../services/contracts'
import { useResource, useStore } from '../../store'

export function useCart() {
  const s = useStore()
  const remote = useResource('/user/cart', 'cart')
  let items: RecordData[] = []
  let error = remote.error
  if (s.demo) {
    items = s.data.cart
  } else {
    try {
      items = normalizeCart(remote.data)
    } catch (e) {
      error = errorText(e)
    }
  }
  return { ...remote, error, items }
}
