export type Role = 'customer' | 'restaurant' | 'rider' | 'admin'
export type RecordData = Record<string, any>
export const roles: Record<Role, string> = {
  customer: 'ลูกค้า',
  restaurant: 'ร้านค้า',
  rider: 'ไรเดอร์',
  admin: 'ผู้ดูแลระบบ',
}
export const roleFrom = (r: string): Role =>
  r === 'PARTNER' || r === 'RESTAURANT'
    ? 'restaurant'
    : r === 'RIDER'
      ? 'rider'
      : r === 'ADMIN'
        ? 'admin'
        : 'customer'
export const money = (n: unknown) =>
  '฿' + (Number(n) || 0).toLocaleString('th-TH', { maximumFractionDigits: 2 })
export const date = (s: unknown) =>
  s ? new Date(String(s)).toLocaleString('th-TH', { dateStyle: 'medium', timeStyle: 'short' }) : '—'
export const statusText: Record<string, string> = {
  'Not Process': 'รอร้านรับออเดอร์',
  Preparing: 'กำลังทำอาหาร',
  Ready: 'พร้อมรับอาหาร',
  Delivering: 'กำลังจัดส่ง',
  Completed: 'สำเร็จ',
  Cancel: 'ยกเลิก',
  CONFIRMED: 'ยืนยันแล้ว',
  PENDING: 'รอยืนยัน',
  REJECTED: 'ปฏิเสธ',
  CANCELLED: 'ยกเลิก',
  COMPLETED: 'สำเร็จ',
  NO_SHOW: 'ไม่มาตามนัด',
  ASSIGNED: 'รับงานแล้ว',
  PICKED_UP: 'รับอาหารแล้ว',
  DELIVERED: 'ส่งสำเร็จ',
  ONLINE: 'ออนไลน์',
  OFFLINE: 'ออฟไลน์',
  PAID: 'ชำระแล้ว',
}
export const restaurants: RecordData[] = [
  {
    id: 1,
    user_id: 2,
    rest_name: 'Sweet Time Cafe',
    rest_description: 'อาหารจานเดียว เครื่องดื่ม และขนมโฮมเมด',
    category: 'คาเฟ่',
    rest_address: 'ถนนสวรรค์วิถี นครสวรรค์',
    open_time: '09:00',
    close_time: '20:00',
    approve: true,
    is_open: true,
    rating: 4.8,
    time: '20–30 นาที',
    emoji: '🍛',
    tone: 'peach',
  },
  {
    id: 2,
    user_id: 3,
    rest_name: 'Little Seoul',
    rest_description: 'อาหารเกาหลีรสชาติต้นตำรับ',
    category: 'เกาหลี',
    rest_address: 'ถนนมาตุลี นครสวรรค์',
    open_time: '10:00',
    close_time: '21:00',
    approve: true,
    is_open: true,
    rating: 4.9,
    time: '25–35 นาที',
    emoji: '🍜',
    tone: 'lilac',
  },
  {
    id: 3,
    user_id: 4,
    rest_name: 'Daily Bowl',
    rest_description: 'สดใหม่ทุกวัน สลัดและอาหารเพื่อสุขภาพ',
    category: 'สุขภาพ',
    rest_address: 'นครสวรรค์',
    open_time: '10:00',
    close_time: '19:00',
    approve: true,
    is_open: true,
    rating: 4.7,
    time: '15–25 นาที',
    emoji: '🥗',
    tone: 'mint',
  },
]
export const menus: RecordData[] = [
  {
    id: 101,
    rest_id: 1,
    menu_name: 'ข้าวผัดกุ้ง',
    menu_description: 'ข้าวผัดหอมกระทะ กุ้งสด ไข่ และผัก',
    price: 90,
    stock: 25,
    status: true,
    category: { menu_cate_name: 'อาหารจานเดียว' },
    emoji: '🍤',
    tone: 'peach',
  },
  {
    id: 102,
    rest_id: 1,
    menu_name: 'สปาเกตตีคาโบนารา',
    menu_description: 'เส้นเหนียวนุ่ม ซอสครีมและเบคอน',
    price: 120,
    stock: 16,
    status: true,
    category: { menu_cate_name: 'อาหารจานเดียว' },
    emoji: '🍝',
    tone: 'lilac',
  },
  {
    id: 103,
    rest_id: 1,
    menu_name: 'น้ำมะพร้าวสด',
    menu_description: 'หวานธรรมชาติ เย็นชื่นใจ',
    price: 45,
    stock: 40,
    status: true,
    category: { menu_cate_name: 'เครื่องดื่ม' },
    emoji: '🥥',
    tone: 'mint',
  },
  {
    id: 104,
    rest_id: 1,
    menu_name: 'สตรอว์เบอร์รีชีสเค้ก',
    menu_description: 'ชีสเค้กเนื้อนุ่มและผลไม้',
    price: 85,
    stock: 14,
    status: true,
    category: { menu_cate_name: 'ของหวาน' },
    emoji: '🍰',
    tone: 'pink',
  },
  {
    id: 201,
    rest_id: 2,
    menu_name: 'บิบิมบับ',
    menu_description: 'ข้าวยำเกาหลี ผักและไข่',
    price: 139,
    stock: 20,
    status: true,
    category: { menu_cate_name: 'อาหารจานเดียว' },
    emoji: '🍚',
    tone: 'peach',
  },
  {
    id: 202,
    rest_id: 2,
    menu_name: 'ต๊อกบกกี',
    menu_description: 'แป้งข้าวเหนียวนุ่ม ซอสเกาหลี',
    price: 95,
    stock: 15,
    status: true,
    category: { menu_cate_name: 'ของทานเล่น' },
    emoji: '🍢',
    tone: 'pink',
  },
  {
    id: 301,
    rest_id: 3,
    menu_name: 'สลัดไก่ย่าง',
    menu_description: 'ผักสดและอกไก่ย่าง',
    price: 115,
    stock: 18,
    status: true,
    category: { menu_cate_name: 'สุขภาพ' },
    emoji: '🥗',
    tone: 'mint',
  },
]
export const initial = {
  restaurants,
  menus,
  cart: [] as RecordData[],
  favorites: [] as number[],
  addresses: [
    {
      id: 1,
      receiver_name: 'ลูกค้าทดลอง',
      phone: '0800000000',
      address: 'บ้านตัวอย่าง นครสวรรค์',
      latitude: 15.7,
      longitude: 100.1,
      is_default: true,
    },
  ] as RecordData[],
  orders: [
    {
      id: 501,
      order_number: 'A0158',
      rest_id: 1,
      restaurant: restaurants[0],
      order_status: 'Ready',
      total: 230,
      subtotal: 210,
      delivery_fee: 20,
      service_fee: 0,
      discount: 0,
      payment_status: 'PAID',
      order_type: 'DELIVERY',
      created_at: new Date().toISOString(),
      address: { receiver_name: 'ลูกค้าทดลอง', phone: '0800000000', address: 'บ้านตัวอย่าง นครสวรรค์' },
      menu_items: [
        { menu_items: menus[0], price: 90, quantity: 1 },
        { menu_items: menus[1], price: 120, quantity: 1 },
      ],
      demoSeed: true,
    },
    {
      id: 500,
      order_number: 'A0157',
      rest_id: 1,
      restaurant: restaurants[0],
      order_status: 'Completed',
      total: 155,
      payment_status: 'PAID',
      order_type: 'DELIVERY',
      created_at: new Date().toISOString(),
      menu_items: [],
      demoSeed: true,
    },
  ] as RecordData[],
  reservations: [] as RecordData[],
  deliveries: [] as RecordData[],
  promotions: [
    {
      id: 1,
      rest_id: 1,
      promotion_name: 'อร่อยคุ้ม ลด 20%',
      promotion_type: 'PERCENT',
      discount_value: 20,
      minimum_order: 100,
      max_discount: 50,
      status: true,
    },
  ] as RecordData[],
  coupons: [] as RecordData[],
  notifications: [
    {
      id: 1,
      title: 'ยินดีต้อนรับ!',
      message: 'เลือกเมนูโปรดแล้วลองสั่งอาหารได้เลย',
      is_read: false,
      created_at: new Date().toISOString(),
    },
  ] as RecordData[],
  users: [
    {
      id: 1,
      first_name: 'ลูกค้าทดลอง',
      last_name: '',
      email: 'customer@example.test',
      role: 'CUSTOMER',
      user_status: true,
    },
    {
      id: 2,
      first_name: 'เจ้าของร้าน',
      last_name: '',
      email: 'partner@example.test',
      role: 'PARTNER',
      user_status: true,
    },
  ] as RecordData[],
  riderOnline: true,
  profile: {
    first_name: 'ลูกค้าทดลอง',
    last_name: '',
    email: 'customer@example.test',
    phone: '0800000000',
  } as RecordData,
  commission: 10,
}
export type DemoData = typeof initial
export function loadDemo(): DemoData {
  try {
    return { ...initial, ...JSON.parse(localStorage.getItem('delivery-demo-v2') || '{}') }
  } catch {
    return initial
  }
}
export function imgUrl(x: RecordData) {
  return x.images?.[0]?.secure_url || x.images?.[0]?.url || x.profile_image || ''
}
export function catName(x: RecordData) {
  return (
    x.category?.menu_cate_name ||
    x.category ||
    x.categories?.[0]?.category?.rest_cate_name ||
    'ทั่วไป'
  )
}
