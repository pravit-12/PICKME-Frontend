import { useRef, useState } from 'react'
import { Link, NavLink, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import {
  Home,
  Store as StoreIcon,
  Bike,
  LayoutDashboard,
  Utensils,
  ClipboardList,
  CalendarDays,
  Wallet,
  Settings,
  LogOut,
  Menu as MenuIcon,
  Bell,
  ShoppingBag,
  UserRound,
  Heart,
  Ticket,
  Users,
  ChevronDown,
  ChevronRight,
  Clock3 as ClockIcon,
  MapPin,
  ShieldCheck,
  X,
} from 'lucide-react'
import { Store, useStore } from './store'
import { roles, Role } from './data'
import { login, request, errorText } from './services/api'
import { exchangeGoogleCredential } from './services/google'
import { saveSession } from './services/session'
import { GoogleSignIn } from './components/GoogleSignIn'
import {
  CustomerHome,
  RestaurantDetail,
  CartPage,
  Checkout,
  Addresses,
  OrdersPage,
  OrderDetail,
  useCart,
} from './Customer'
import { Reservations, Favorites, Coupons, Notifications, Profile } from './More'
import {
  RestaurantDashboard,
  MenuManage,
  PromotionsManage,
  Sales,
  ShopSettings,
  RiderJobs,
  RiderDetail,
  Earnings,
  AdminDashboard,
  AdminUsers,
  Approvals,
  Platform,
  QueuePage,
  RestaurantCustomers,
  StaffPage,
} from './Workspace'
import { Field, formData } from './ui'
import { APP_NAME, Brand, FullLogo } from './Brand'
const navs: Record<Role, { path: string; label: string; icon: any }[]> = {
  customer: [
    { path: '/', label: 'หน้าหลัก', icon: Home },
    { path: '/restaurants', label: 'ร้านอาหาร', icon: StoreIcon },
    { path: '/cart', label: 'ตะกร้า', icon: ShoppingBag },
    { path: '/orders', label: 'คำสั่งซื้อ', icon: ClipboardList },
    { path: '/reservations', label: 'จองโต๊ะ', icon: CalendarDays },
    { path: '/favorites', label: 'เมนูโปรด', icon: Heart },
    { path: '/coupons', label: 'คูปอง', icon: Ticket },
    { path: '/addresses', label: 'ที่อยู่จัดส่ง', icon: MapPin },
    { path: '/profile', label: 'โปรไฟล์', icon: UserRound },
  ],
  restaurant: [
    { path: '/', label: 'หน้าหลัก', icon: LayoutDashboard },
    { path: '/orders', label: 'ออเดอร์', icon: ClipboardList },
    { path: '/queue', label: 'จัดการคิวรับอาหาร', icon: ClockIcon },
    { path: '/reservations', label: 'จองโต๊ะ', icon: CalendarDays },
    { path: '/menus', label: 'จัดการเมนู', icon: Utensils },
    { path: '/promotions', label: 'โปรโมชัน', icon: Ticket },
    { path: '/reports', label: 'รายงานยอดขาย', icon: Wallet },
    { path: '/customers', label: 'ลูกค้าของร้าน', icon: Users },
    { path: '/staff', label: 'พนักงาน', icon: UserRound },
    { path: '/settings', label: 'ตั้งค่าร้าน', icon: Settings },
    { path: '/profile', label: 'โปรไฟล์', icon: UserRound },
  ],
  rider: [
    { path: '/', label: 'งานจัดส่ง', icon: Bike },
    { path: '/earnings', label: 'รายได้ / ประวัติ', icon: Wallet },
    { path: '/notifications', label: 'แจ้งเตือน', icon: Bell },
    { path: '/profile', label: 'โปรไฟล์', icon: UserRound },
  ],
  admin: [
    { path: '/', label: 'ภาพรวมระบบ', icon: LayoutDashboard },
    { path: '/users', label: 'ผู้ใช้งาน', icon: Users },
    { path: '/approvals', label: 'อนุมัติร้านอาหาร', icon: StoreIcon },
    { path: '/platform', label: 'ตั้งค่าระบบ', icon: Settings },
    { path: '/profile', label: 'โปรไฟล์', icon: UserRound },
  ],
}
function CartBadge() {
  const c = useCart()
  return (
    <Link className="top-icon" aria-label="ตะกร้าอาหาร" to="/cart">
      <ShoppingBag size={21} />
      {c.items.length > 0 && (
        <span className="count">{c.items.reduce((n, x) => n + x.quantity, 0)}</span>
      )}
    </Link>
  )
}
function Shell() {
  const s = useStore(),
    nav = useNavigate(),
    loc = useLocation()
  const [opened, setOpened] = useState(false)
  const list = navs[s.role]
  const title = list.find((x) => x.path === loc.pathname)?.label || 'รายละเอียด'
  return (
    <div className="shell">
      <aside className={'sidebar ' + (opened ? 'show' : '')}>
        <div className="sidebar-top">
          <Brand />
          <button
            className="icon-button mobile-only"
            onClick={() => setOpened(false)}
            aria-label="ปิดเมนู"
          >
            <X />
          </button>
        </div>
        <div className="role-box">
          <small>{s.demo ? 'ทดลองใช้งานในบทบาท' : 'บัญชีของคุณ'}</small>
          {s.demo ? (
            <select
              value={s.role}
              onChange={(e) => {
                s.switchRole(e.target.value as Role)
                nav('/')
                setOpened(false)
              }}
              aria-label="เลือกบทบาททดลอง"
            >
              {Object.entries(roles).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          ) : (
            <b>{roles[s.role]}</b>
          )}
        </div>
        <nav>
          {list.map((x) => (
            <NavLink end={x.path === '/'} key={x.path} to={x.path} onClick={() => setOpened(false)}>
              <x.icon size={20} />
              <span>{x.label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-bottom">
          {s.demo ? (
            <div className="demo-card">
              <ShieldCheck size={22} />
              <b>โหมดทดลอง</b>
              <small>ข้อมูลจำลอง · ไม่ตัดเงินจริง</small>
              <Link to="/login" className="secondary">
                เข้าสู่ระบบจริง
              </Link>
            </div>
          ) : (
            <button
              className="secondary full"
              onClick={() => {
                s.signOut()
                nav('/login')
              }}
            >
              <LogOut size={18} /> ออกจากระบบ
            </button>
          )}
        </div>
      </aside>
      {opened && <div className="mobile-shade" onClick={() => setOpened(false)} />}
      <main>
        <header className="topbar">
          <button
            className="icon-button mobile-only"
            onClick={() => setOpened(true)}
            aria-label="เปิดเมนู"
          >
            <MenuIcon />
          </button>
          <div className="mobile-brand">
            <Brand compact />
          </div>
          <div className="breadcrumb">
            {roles[s.role]} <ChevronRight size={15} /> <b>{title}</b>
          </div>
          <div className="top-actions">
            {s.demo && <span className="demo-pill">DEMO</span>}
            {s.role === 'customer' && <CartBadge />}
            <Link className="top-icon" aria-label="การแจ้งเตือน" to="/notifications">
              <Bell size={21} />
            </Link>
            <Link className="user-chip" to="/profile">
              <div className="avatar">
                <UserRound size={21} />
              </div>
              <div>
                <b>{s.user?.firstname || roles[s.role] + 'ทดลอง'}</b>
                <small>{roles[s.role]}</small>
              </div>
              <ChevronDown size={15} />
            </Link>
          </div>
        </header>
        <div className="content">
          <Routes key={s.role}>
            <Route
              path="/"
              element={
                s.role === 'customer' ? (
                  <CustomerHome />
                ) : s.role === 'restaurant' ? (
                  <RestaurantDashboard />
                ) : s.role === 'rider' ? (
                  <RiderJobs />
                ) : (
                  <AdminDashboard />
                )
              }
            />
            <Route path="/profile" element={<Profile />} />
            <Route path="/notifications" element={<Notifications />} />
            {s.role === 'customer' && (
              <>
                <Route path="/restaurants" element={<CustomerHome />} />
                <Route path="/restaurants/:id" element={<RestaurantDetail />} />
                <Route path="/cart" element={<CartPage />} />
                <Route path="/checkout" element={<Checkout />} />
                <Route path="/addresses" element={<Addresses />} />
                <Route path="/favorites" element={<Favorites />} />
                <Route path="/coupons" element={<Coupons />} />
              </>
            )}
            {(s.role === 'customer' || s.role === 'restaurant') && (
              <>
                <Route path="/orders" element={<OrdersPage />} />
                <Route path="/orders/:id" element={<OrderDetail />} />
                <Route path="/reservations" element={<Reservations />} />
              </>
            )}
            {s.role === 'restaurant' && (
              <>
                <Route path="/queue" element={<QueuePage />} />
                <Route path="/customers" element={<RestaurantCustomers />} />
                <Route path="/staff" element={<StaffPage />} />
                <Route path="/menus" element={<MenuManage />} />
                <Route path="/promotions" element={<PromotionsManage />} />
                <Route path="/reports" element={<Sales />} />
                <Route path="/settings" element={<ShopSettings />} />
              </>
            )}
            {s.role === 'rider' && (
              <>
                <Route path="/job/:id" element={<RiderDetail />} />
                <Route path="/delivery/:id" element={<RiderDetail />} />
                <Route path="/earnings" element={<Earnings />} />
              </>
            )}
            {s.role === 'admin' && (
              <>
                <Route path="/users" element={<AdminUsers />} />
                <Route path="/approvals" element={<Approvals />} />
                <Route path="/platform" element={<Platform />} />
              </>
            )}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </main>
      <nav className="bottom-nav">
        {(s.role === 'customer'
          ? [list[0], list[1], list[2], list[3], list[8]]
          : s.role === 'restaurant'
            ? [list[0], list[1], list[2], list[4], list[list.length - 1]]
            : list.slice(0, 5)
        ).map((x) => (
          <NavLink end={x.path === '/'} key={x.path} to={x.path}>
            <x.icon size={21} />
            <span>{x.label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
function Auth() {
  const s = useStore(),
    navigate = useNavigate()
  const [mode, setMode] = useState('login'),
    [busy, setBusy] = useState(false),
    [err, setErr] = useState(''),
    [email, setEmail] = useState('')
  const authBusy = useRef(false)
  async function googleSignIn(credential: string, challengeId: string, signal: AbortSignal) {
    if (authBusy.current) throw new Error('กำลังเข้าสู่ระบบ กรุณาลองใหม่')
    authBusy.current = true
    setBusy(true)
    setErr('')
    try {
      const response = await exchangeGoogleCredential(credential, challengeId, signal)
      if (signal.aborted) return
      const user = saveSession(response.token, response.payload)
      s.setLogin(user)
      navigate('/')
    } finally {
      authBusy.current = false
      setBusy(false)
    }
  }
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (authBusy.current) return
    authBusy.current = true
    setBusy(true)
    setErr('')
    const f = formData(e)
    try {
      if (mode === 'login') {
        const user = await login(String(f.identifier), String(f.password))
        s.setLogin(user)
        navigate('/')
      } else if (mode === 'register') {
        await request('POST', '/register', f)
        s.toast('สมัครสมาชิกสำเร็จ เข้าสู่ระบบได้เลย')
        setMode('login')
      } else if (mode === 'forgot') {
        await request('POST', '/forgot-password', { email: f.email })
        setEmail(String(f.email))
        setMode('otp')
      } else if (mode === 'otp') {
        await request('POST', '/verify-otp', { email, otp: f.otp })
        setMode('reset')
      } else {
        await request('POST', '/reset-password', { email, newPassword: f.newPassword })
        s.toast('ตั้งรหัสผ่านใหม่แล้ว')
        setMode('login')
      }
    } catch (e) {
      setErr(errorText(e))
    } finally {
      authBusy.current = false
      setBusy(false)
    }
  }
  const title: Record<string, string> = {
    login: 'เข้าสู่ระบบ',
    register: 'สมัครสมาชิก',
    forgot: 'ลืมรหัสผ่าน',
    otp: 'ยืนยันรหัส OTP',
    reset: 'ตั้งรหัสผ่านใหม่',
  }
  return (
    <div className="auth">
      <div className="auth-art">
        <FullLogo />
        <p className="auth-tagline">สั่งอาหาร · รับที่ร้าน · จองโต๊ะ</p>
      </div>
      <div className="auth-main">
        <form key={mode} className="form auth-form" onSubmit={submit}>
          <h1>{title[mode]}</h1>
          <p className="muted">{APP_NAME} · สั่งอาหารและจองโต๊ะ</p>
          {err && <div className="notice error">{err}</div>}
          {mode === 'login' ? (
            <>
              <Field label="อีเมลหรือชื่อผู้ใช้">
                <input name="identifier" required autoComplete="username" />
              </Field>
              <Field label="รหัสผ่าน">
                <input name="password" type="password" required autoComplete="current-password" />
              </Field>
              <button
                className="text-button"
                type="button"
                disabled={busy}
                onClick={() => setMode('forgot')}
              >
                ลืมรหัสผ่าน?
              </button>
            </>
          ) : mode === 'register' ? (
            <>
              <div className="form-grid">
                <Field label="ชื่อ">
                  <input name="firstname" required />
                </Field>
                <Field label="นามสกุล">
                  <input name="lastname" required />
                </Field>
              </div>
              <Field label="อีเมล">
                <input name="email" type="email" required />
              </Field>
              <Field label="ชื่อผู้ใช้">
                <input name="username" required />
              </Field>
              <Field label="เพศ">
                <select name="gender">
                  <option value="MALE">ชาย</option>
                  <option value="FEMALE">หญิง</option>
                  <option value="OTHER">อื่น ๆ</option>
                </select>
              </Field>
              <Field label="รหัสผ่าน">
                <input name="password" type="password" required minLength={8} />
              </Field>
            </>
          ) : mode === 'forgot' ? (
            <Field label="อีเมล">
              <input name="email" type="email" required />
            </Field>
          ) : mode === 'otp' ? (
            <Field label="OTP">
              <input name="otp" required inputMode="numeric" />
            </Field>
          ) : (
            <Field label="รหัสผ่านใหม่">
              <input name="newPassword" type="password" minLength={8} required />
            </Field>
          )}
          <button className="primary full" disabled={busy}>
            {busy ? 'กำลังดำเนินการ…' : title[mode]}
          </button>
          {(mode === 'login' || mode === 'register') && (
            <GoogleSignIn disabled={busy} onCredential={googleSignIn} />
          )}
          <button
            type="button"
            className="secondary full"
            disabled={busy}
            onClick={() => {
              setErr('')
              setMode(mode === 'login' ? 'register' : 'login')
            }}
          >
            {mode === 'login' ? 'สร้างบัญชีใหม่' : 'กลับเข้าสู่ระบบ'}
          </button>
          {s.demoAvailable && (
            <button
              type="button"
              className="text-button"
              disabled={busy}
              onClick={() => {
                s.startDemo()
                navigate('/')
              }}
            >
              เปิดโหมดพัฒนา (Demo)
            </button>
          )}
        </form>
      </div>
    </div>
  )
}
function Routing() {
  const s = useStore()
  return (
    <Routes>
      <Route path="/login" element={s.user ? <Navigate to="/" replace /> : <Auth />} />
      <Route path="/*" element={s.user || s.demo ? <Shell /> : <Navigate to="/login" replace />} />
    </Routes>
  )
}
export default function App() {
  return (
    <Store>
      <Routing />
    </Store>
  )
}
