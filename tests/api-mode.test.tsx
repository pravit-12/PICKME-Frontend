// @vitest-environment jsdom
import React from 'react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { render, screen, fireEvent, cleanup, waitFor } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import { AxiosError, type AxiosAdapter, type AxiosResponse } from 'axios'
import App from '../src/App'
import { api } from '../src/services/api'
import { sessionUser, token } from '../src/services/session'

const originalAdapter = api.defaults.adapter
const calls: { method: string; url: string; body: any; authorization?: string }[] = []
const testMenu = {
  id: 301,
  rest_id: 7,
  menu_name: 'เมนูจาก API',
  price: '120.00',
  stock: 10,
  status: true,
}
let expire = false
let role = 'CUSTOMER'
const mock: AxiosAdapter = async (config) => {
  const method = String(config.method).toUpperCase()
  const url = String(config.url)
  const body = typeof config.data === 'string' ? JSON.parse(config.data) : config.data
  const authorization = String(config.headers.Authorization || '')
  calls.push({ method, url, body, authorization })
  const respond = (data: unknown, status = 200): AxiosResponse => ({
    data,
    status,
    statusText: 'OK',
    headers: {},
    config,
  })
  if (expire && url === '/restaurants')
    throw new AxiosError(
      'Unauthorized',
      'ERR_BAD_REQUEST',
      config,
      undefined,
      respond({ message: 'Unauthorized' }, 401),
    )
  if (url === '/login')
    return respond({
      token: 'mock-access-token',
      payload: { id: 9, firstname: 'Test account', role, email: 'test@example.test' },
    })
  if (url === '/restaurants')
    return respond([{ id: 7, user_id: 9, rest_name: 'ร้านจาก API', approve: true, is_open: true }])
  if (url === '/user/cart')
    return respond({
      ok: true,
      cart: { cart_items: [{ id: 61, price: '120.00', quantity: 2, menu_items: testMenu }] },
    })
  if (url === '/user/address')
    return respond([
      {
        id: 30,
        user_id: 9,
        receiver_name: 'ผู้รับจาก API',
        phone: '0000000000',
        address: 'ที่อยู่ทดสอบ',
        is_default: true,
      },
    ])
  if (url === '/checkout/summary')
    return respond({
      ok: true,
      summary: {
        address_id: 30,
        restaurant_id: 7,
        subtotal: 240,
        delivery_fee: 13,
        service_fee: 0,
        discount: 0,
        total: 253,
      },
    })
  if (url === '/restaurant/orders')
    return respond({
      orders: [
        {
          id: 500,
          rest_id: 7,
          order_number: 'API-500',
          order_status: 'Not Process',
          total: 240,
          created_at: new Date().toISOString(),
          menu_items: [],
        },
      ],
    })
  if (url === '/logout') return respond({ message: 'Logged out' })
  return respond([])
}
beforeEach(() => {
  calls.length = 0
  expire = false
  role = 'CUSTOMER'
  sessionStorage.clear()
  localStorage.clear()
  vi.stubEnv('VITE_ENABLE_DEMO', 'false')
  vi.stubEnv('VITE_ENABLE_VERIFIED_PRIVATE_LISTS', 'true')
  api.defaults.adapter = mock
  window.history.replaceState({}, '', '/')
})
afterEach(() => {
  cleanup()
  vi.unstubAllEnvs()
  api.defaults.adapter = originalAdapter
})
function app() {
  render(
    <BrowserRouter>
      <App />
    </BrowserRouter>,
  )
}
async function signIn() {
  fireEvent.change(screen.getByLabelText('อีเมลหรือชื่อผู้ใช้'), {
    target: { value: 'test@example.test' },
  })
  fireEvent.change(screen.getByLabelText('รหัสผ่าน'), { target: { value: 'test-password' } })
  fireEvent.click(screen.getByRole('button', { name: 'เข้าสู่ระบบ' }))
  await waitFor(() => expect(sessionUser()?.id).toBe(9))
}
test('defaults to login and protects direct routes; no requests made while signed out', () => {
  window.history.replaceState({}, '', '/checkout')
  app()
  expect(screen.getByRole('heading', { name: 'เข้าสู่ระบบ' })).toBeTruthy()
  expect(screen.queryByText('เปิดโหมดพัฒนา (Demo)')).toBeNull()
  expect(calls.length).toBe(0)
})
test('customer login loads real cart and server summary; no sample data or false payment', async () => {
  app()
  await signIn()
  await screen.findByRole('link', { name: /ร้านจาก API/ })
  expect(screen.queryByText('Sweet Time Cafe')).toBeNull()
  expect(token()).toBe('mock-access-token')
  expect(localStorage.getItem('delivery_token')).toBeNull()
  fireEvent.click(screen.getAllByRole('link', { name: 'ตะกร้า' })[0])
  await screen.findByText('เมนูจาก API')
  fireEvent.click(screen.getByRole('link', { name: /ดำเนินการต่อ/ }))
  await screen.findByText('฿253')
  expect(
    calls.some(
      (c) =>
        c.url === '/checkout/summary' &&
        c.body.address_id === 30 &&
        c.authorization === 'Bearer mock-access-token',
    ),
  ).toBe(true)
  expect(screen.queryByRole('button', { name: /ยืนยันชำระเงินจำลอง/ })).toBeNull()
})
test('partner uses restaurant-scoped order list and cannot switch role', async () => {
  role = 'PARTNER'
  app()
  await signIn()
  await screen.findByRole('heading', { name: 'ภาพรวมร้านอาหาร' })
  expect(screen.queryByLabelText('เลือกบทบาททดลอง')).toBeNull()
  fireEvent.click(await screen.findByRole('link', { name: /API-500/ }))
  await screen.findByRole('heading', { name: /API-500/ })
  expect(calls.some((c) => c.url === '/orders/500')).toBe(false)
  expect(calls.some((c) => c.url === '/restaurant/orders')).toBe(true)
})
test('expired session clears tab credentials and returns to login', async () => {
  expire = true
  app()
  await signIn()
  await waitFor(() => expect(token()).toBeNull())
  expect(await screen.findByRole('heading', { name: 'เข้าสู่ระบบ' })).toBeTruthy()
})
