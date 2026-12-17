import { useList, useStore } from '../../store'

export function useRestaurant() {
  const s = useStore(),
    r = useList('/restaurants')
  return {
    ...r,
    restaurant: s.demo ? s.data.restaurants[0] : r.items.find((x) => x.user_id === s.user?.id),
  }
}
