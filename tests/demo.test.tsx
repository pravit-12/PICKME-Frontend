// @vitest-environment jsdom
import React from 'react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { render, screen, fireEvent, cleanup, within } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import App from '../src/App'
beforeEach(() => {
  localStorage.clear()
  sessionStorage.clear()
  vi.stubEnv('VITE_ENABLE_DEMO', 'true')
  window.history.replaceState({}, '', '/')
  vi.stubGlobal('confirm', () => true)
})
afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
})
const click = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }))
const role = (value: string) =>
  fireEvent.change(screen.getByLabelText('เลือกบทบาททดลอง'), { target: { value } })
test('customer cart quantities and checkout -> restaurant preparing/ready -> rider delivery -> customer review', () => {
  render(
    <BrowserRouter>
      <App />
    </BrowserRouter>,
  )
  click('เปิดโหมดพัฒนา (Demo)')
  fireEvent.click(screen.getByRole('link', { name: /Sweet Time Cafe/ }))
  click('เพิ่มข้าวผัดกุ้ง')
  click(/เพิ่มลงตะกร้า/)
  click('เพิ่มสปาเกตตีคาโบนารา')
  click(/เพิ่มลงตะกร้า/)
  click(/ไปที่ตะกร้า/)
  expect(screen.getByRole('heading', { name: 'ตะกร้าอาหาร' })).toBeTruthy()
  fireEvent.click(screen.getAllByRole('button', { name: 'เพิ่มจำนวน' })[0])
  expect(screen.getAllByText('฿300').length).toBeGreaterThan(0)
  fireEvent.click(screen.getByRole('link', { name: /ดำเนินการต่อ/ }))
  fireEvent.change(screen.getByPlaceholderText('SWEET20 หรือ ID โปรโมชัน'), {
    target: { value: 'SWEET20' },
  })
  click('ใช้ส่วนลด')
  expect(screen.getByText('฿275')).toBeTruthy()
  click(/ยืนยันชำระเงินจำลอง/)
  expect(screen.getByText('ชำระแล้ว')).toBeTruthy()
  const orderPath = location.pathname
  const orderId = Number(orderPath.split('/').pop())
  role('restaurant')
  fireEvent.click(screen.getByRole('link', { name: 'จัดการออเดอร์' }))
  const order = screen.getByRole('link', { name: /DEMO-/ })
  fireEvent.click(order)
  click('รับออเดอร์')
  click('พร้อมส่ง / พร้อมรับ')
  role('rider')
  const cards = screen.getAllByRole('article')
  const card = cards.find((x) => x.textContent?.includes('DEMO-'))!
  fireEvent.click(within(card).getByRole('button', { name: 'ดูรายละเอียดงาน' }))
  click('รับงานนี้')
  click('ยืนยันรับอาหาร')
  click('ส่งอาหารสำเร็จ')
  role('customer')
  fireEvent.click(screen.getAllByRole('link', { name: 'คำสั่งซื้อ' })[0])
  fireEvent.click(screen.getByRole('link', { name: /DEMO-/ }))
  expect(screen.getByRole('heading', { name: 'รีวิวร้านอาหาร' })).toBeTruthy()
  click('ส่งรีวิว')
  expect(screen.getByText('รีวิวแล้ว · 5 ดาว')).toBeTruthy()
  const saved = JSON.parse(localStorage.getItem('delivery-demo-v2')!)
  expect(saved.orders.find((o: any) => o.id === orderId).order_status).toBe('Completed')
  expect(saved.cart).toEqual([])
})
test('pickup produces QR and reservation is persisted', () => {
  render(
    <BrowserRouter>
      <App />
    </BrowserRouter>,
  )
  click('เปิดโหมดพัฒนา (Demo)')
  fireEvent.click(screen.getByRole('link', { name: /Sweet Time Cafe/ }))
  click('เพิ่มข้าวผัดกุ้ง')
  click(/เพิ่มลงตะกร้า/)
  click(/ไปที่ตะกร้า/)
  fireEvent.click(screen.getByRole('link', { name: /ดำเนินการต่อ/ }))
  click('รับที่ร้าน')
  click(/ยืนยันชำระเงินจำลอง/)
  expect(screen.getByRole('heading', { name: 'QR รับอาหาร' })).toBeTruthy()
  fireEvent.click(screen.getAllByRole('link', { name: 'จองโต๊ะ' })[0])
  click('จองโต๊ะใหม่')
  fireEvent.change(screen.getByLabelText('เลือกร้านอาหาร'), { target: { value: '1' } })
  fireEvent.change(screen.getByLabelText('โต๊ะ'), { target: { value: '1' } })
  const future = new Date(Date.now() + 86400000).toISOString().slice(0, 16)
  fireEvent.change(screen.getByLabelText('วันและเวลา'), { target: { value: future } })
  click('ยืนยันการจอง')
  expect(screen.getByText('ยืนยันแล้ว')).toBeTruthy()
})
