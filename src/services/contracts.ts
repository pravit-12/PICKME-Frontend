/** DTOs and normalization for the most important order flow. Prisma decimals
 * can be JSON strings; convert them before UI arithmetic.
 */
type JsonObject = Record<string, unknown>

export interface CheckoutSummary {
  restaurant_id: number
  address_id: number
  subtotal: number
  delivery_fee: number
  service_fee: number
  discount: number
  total: number
  distance_km?: number
}
export interface CartLine {
  id: number
  cart_id: number
  rest_id: number
  menu_name: string
  price: number
  quantity: number
  note?: string | null
  [key: string]: unknown
}
function object(value: unknown, label: string): JsonObject {
  if (!value || typeof value !== 'object' || Array.isArray(value))
    throw new Error('รูปแบบข้อมูล ' + label + ' ไม่ถูกต้อง')
  return value as JsonObject
}
function positiveId(v: unknown, label: string): number {
  if (typeof v !== 'number' || !Number.isSafeInteger(v) || v <= 0)
    throw new Error('รหัส ' + label + ' จาก API ไม่ถูกต้อง')
  return v
}
function amount(v: unknown, label: string): number {
  if (
    (typeof v !== 'number' && typeof v !== 'string') ||
    String(v).trim() === '' ||
    !Number.isFinite(Number(v)) ||
    Number(v) < 0
  )
    throw new Error('ยอด ' + label + ' จาก API ไม่ถูกต้อง')
  return Number(v)
}
const cents = (v: number) => Math.round(v * 100)
export function parseCheckoutSummary(response: unknown, expectedAddress: number): CheckoutSummary {
  const envelope = object(response, 'Checkout')
  if (envelope.ok !== true) throw new Error('API ไม่ยืนยันยอด Checkout')
  const x = object(envelope.summary, 'summary')
  const result = {
    restaurant_id: positiveId(x.restaurant_id, 'restaurant'),
    address_id: positiveId(x.address_id, 'address'),
    subtotal: amount(x.subtotal, 'อาหาร'),
    delivery_fee: amount(x.delivery_fee, 'จัดส่ง'),
    service_fee: amount(x.service_fee, 'บริการ'),
    discount: amount(x.discount, 'ส่วนลด'),
    total: amount(x.total, 'รวม'),
  }
  if (result.address_id !== expectedAddress) throw new Error('ที่อยู่ในยอด Checkout ไม่ตรงกับที่เลือก')
  if (
    cents(result.subtotal) +
      cents(result.delivery_fee) +
      cents(result.service_fee) -
      cents(result.discount) !==
    cents(result.total)
  )
    throw new Error('ยอด Checkout ไม่สอดคล้องกัน กรุณาติดต่อทีม Backend')
  return result
}
export function normalizeCart(cart: unknown): CartLine[] {
  if (cart == null) return []
  const { cart_items } = object(cart, 'ตะกร้า')
  if (!Array.isArray(cart_items)) throw new Error('รูปแบบรายการตะกร้าจาก API ไม่ถูกต้อง')
  return cart_items.map((value) => {
    const x = object(value, 'รายการอาหาร')
    const m = object(x.menu_items, 'เมนู')
    const quantity = positiveId(x.quantity, 'จำนวน')
    if (typeof m.menu_name !== 'string') throw new Error('API ไม่ส่งชื่อเมนู')
    return {
      ...m,
      id: positiveId(m.id, 'menu'),
      cart_id: positiveId(x.id, 'cart item'),
      rest_id: positiveId(m.rest_id, 'restaurant'),
      menu_name: m.menu_name,
      price: amount(x.price, 'ราคา'),
      quantity,
      note: typeof x.note === 'string' ? x.note : null,
    }
  })
}
