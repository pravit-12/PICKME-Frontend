import { expect, test } from 'vitest'
import { normalizeCart, parseCheckoutSummary } from '../src/services/contracts'
const response = {
  ok: true,
  summary: {
    restaurant_id: 3,
    address_id: 4,
    subtotal: '100.00',
    delivery_fee: '25.00',
    service_fee: 0,
    discount: 10,
    total: '115.00',
  },
}
test('normalizes Prisma decimal strings and validates amount/address', () => {
  expect(parseCheckoutSummary(response, 4).total).toBe(115)
  expect(() =>
    parseCheckoutSummary({ ...response, summary: { ...response.summary, total: 1 } }, 4),
  ).toThrow()
  expect(() => parseCheckoutSummary(response, 99)).toThrow()
  expect(() =>
    parseCheckoutSummary({ ...response, summary: { ...response.summary, total: NaN } }, 4),
  ).toThrow()
})
test('cart normalization converts decimal strings and rejects invalid items', () => {
  const row = {
    id: 1,
    price: '55.50',
    quantity: 2,
    menu_items: { id: 5, rest_id: 7, menu_name: 'ทดสอบ' },
  }
  expect(normalizeCart({ cart_items: [row] })[0].price).toBe(55.5)
  expect(normalizeCart(null)).toEqual([])
  expect(() => normalizeCart({ cart_items: [{ ...row, quantity: -1 }] })).toThrow()
})
