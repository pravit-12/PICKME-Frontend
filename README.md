# PICKME Frontend — Team Handoff (v3.2)

โปรเจกต์ **ซอร์สโค้ดสำหรับทีมพัฒนาต่อ** ของระบบสั่งอาหาร/จองโต๊ะ/จัดส่ง อ้างอิง API ของทีมจากไฟล์ Backend ที่ส่งมา ใช้ React + TypeScript + Vite, React Router, Axios, Stripe Elements, Lucide และ QRCode React

- เปิดด้วย **หน้า Login จริง** โดยค่าเริ่มต้น
- รองรับ Google Identity Services เมื่อทีมตั้งค่า Client ID และเพิ่ม API ตาม GOOGLE-LOGIN.md; ปิดไว้ก่อนโดยค่าเริ่มต้น
- บทบาทจริงมาจากบัญชีที่ Backend ส่งกลับ ไม่สามารถสลับบทบาทเองได้
- ไม่มีบัญชีตัวอย่างในโหมด API; เมื่อ API ล้มเหลวจะไม่แสดงข้อมูล Demo แทน
- Demo สำหรับนักพัฒนาเปิดได้เฉพาะ Vite dev mode และต้องตั้งค่าด้วยตนเอง
- Backend และฐานข้อมูลของทีมไม่ได้ถูกแก้ไข
- ยังไม่ใช่ Production release: API บางส่วนต้องทำงานร่วมกับทีม Backend ก่อน

## 1. เริ่มต้นใช้งาน (VS Code / Windows)

ติดตั้ง Node.js 22 LTS หรือรุ่นใหม่กว่าที่ทีมใช้ แล้วแตก ZIP เปิดโฟลเดอร์ `PICKME-Frontend` (ที่มี package.json)

```powershell
npm ci
Copy-Item .env.example .env.local
npm run dev
```

macOS/Linux ใช้ `cp .env.example .env.local` แทน Copy-Item

แก้ `.env.local` ให้ตรงกับ URL ของ Backend (มี /api)
```dotenv
VITE_API_URL=http://localhost:3000/api
VITE_ENABLE_DEMO=false
VITE_ENABLE_VERIFIED_PRIVATE_LISTS=false
VITE_ENABLE_TEST_PAYMENTS=false
VITE_STRIPE_PUBLISHABLE_KEY=
VITE_GOOGLE_CLIENT_ID=
VITE_ENABLE_GOOGLE_LOGIN=false
```

เปิด Backend และตั้งค่าฐานข้อมูลตามคู่มือของทีมก่อนเปิด Frontend ใช้ URL ที่ Terminal แสดง ปกติ http://localhost:5173
จากนั้นเข้าสู่ระบบด้วยบัญชีที่ทีม Backend สร้างให้

**Google Login:** อ่าน [GOOGLE-LOGIN.md](GOOGLE-LOGIN.md) สำหรับขั้นตอนตั้งค่า Google Cloud และ API contract ที่ต้องเพิ่มใน Backend

**หมายเหตุ:** API ปัจจุบันมีข้อจำกัดที่ต้องแก้ก่อนเปิดระบบจริง เช่น checkout/payment, private lists, rider workflow และ API การจัดการตะกร้ารายเมนู อ่าน API-NOTES.md และ HANDOFF.md เพื่อแบ่งงาน

## 2. การจัดโครงสร้าง

```text
src/
  App.tsx                   # Navigation / Login / Route guards
  Brand.tsx                 # PICKME branding / logo
  main.tsx                  # Application entry
  pages/
    customer/
      RestaurantBrowse.tsx  # หน้าแรกและค้นหาร้าน
      RestaurantDetail.tsx  # รายละเอียดร้าน/เมนู
      CartPage.tsx          # ตะกร้า
      CartState.ts          # hook แปลงข้อมูลตะกร้าจาก API
      Checkout.tsx          # Checkout + ที่อยู่ + ยอดจาก Server
      Addresses.tsx        # จัดการที่อยู่
      Favorites.tsx        # เมนูโปรด
      Coupons.tsx          # คูปอง
    restaurant/
      Dashboard.tsx        # ภาพรวมร้าน
      QueuePage.tsx        # คิวรับอาหาร
      MenuManage.tsx       # เมนู
      PromotionsManage.tsx # โปรโมชัน
      Sales.tsx            # รายงานจากออเดอร์
      Customers.tsx        # ลูกค้าของร้าน
      StaffPage.tsx        # พนักงาน (Demo)
      ShopSettings.tsx     # ตั้งค่าร้าน
      useRestaurant.ts     # ร้านของบัญชีปัจจุบัน
    rider/
      RiderJobs.tsx        # งานจัดส่ง
      RiderDetail.tsx      # รายละเอียดงาน
      Earnings.tsx         # รายได้และประวัติ
    admin/                # Dashboard, Users, Approvals, Platform
    shared/               # Orders, Reservations, Notifications, Profile, Stats
  services/
    api.ts                # Axios, headers, error handling
    session.ts            # sessionStorage, role validation
    contracts.ts          # DTOs และตรวจสอบยอด/ตะกร้า
    features.ts           # feature gates สำหรับ upstream ที่ยังไม่พร้อม
  Payment.tsx             # Stripe test mode
  store.tsx               # Account state + API hooks + Demo state
  data.ts                 # ข้อมูลตัวอย่างและ formatter
  ui.tsx                  # Shared components
  styles.css              # Responsive layout, pink theme
tests/                    # Demo, mock API และ contract tests
.github/workflows/        # ตัวอย่าง GitHub Actions CI
.env.example              # Template เท่านั้น ไม่มี secret
```

## 3. เปิด Demo เพื่อเช็ก UI ระหว่างพัฒนา

เปลี่ยน `VITE_ENABLE_DEMO=true` ใน .env.local แล้ว restart npm run dev
บนหน้า Login จะมีปุ่ม “เปิดโหมดพัฒนา (Demo)” เมื่อกดแล้วสามารถเลือกบทบาทได้
ข้อมูลจำลองเก็บใน localStorage แยกจาก session จริง ไม่ตัดเงินจริง ไม่บันทึกภาพหลักฐานจริง
Demo ไม่ปรากฏใน production build แม้กำหนด flag เป็น true

เส้นทางทดลอง:
Sweet Time Cafe → เลือกเมนู → ตะกร้า → Checkout → ชำระเงินจำลอง → ร้านรับออเดอร์ → ไรเดอร์รับงาน → ส่งสำเร็จ → ลูกค้ารีวิว
สามารถทดลอง Pickup QR, จองโต๊ะ, และส่วนจัดการร้านอื่นๆ ได้ด้วย

## 4. คำสั่งสำหรับนักพัฒนา

```bash
npm ci
npm run dev
npm run format
npm run format:check
npm run typecheck
npm test
npm run build
npm run preview
```

Build output อยู่ใน dist/ (ไม่ใส่ใน ZIP source)
มี vercel.json สำหรับ SPA route fallback หากทีมเลือก deploy บน Vercel ไม่ได้เผยแพร่เว็บให้โดยอัตโนมัติ

หากนำเข้า Git:
1. แตก ZIP เป็นโฟลเดอร์ Frontend ของทีม
2. ใช้ branch ใหม่จาก repository ของทีมตาม workflow ที่ตกลงกัน
3. commit package.json, package-lock.json, src/, tests/, docs, config
4. ไม่ commit .env.local, node_modules, dist หรือข้อมูลลับ
5. เปิด Pull Request ให้เพื่อนร่วมทีม review
6. ตรวจทั้ง Frontend CI และ End-to-end กับ API บน test database ก่อน release

## 5. สถานะการทดสอบและข้อจำกัด

- TypeScript typecheck / Vite build / automated tests สำหรับ Demo, mocked API, DTOs: ตรวจแล้ว
- Mock API tests ไม่ใช่การรัน API จริงของทีม
- ไม่มีการทำธุรกรรม Stripe จริง
- ไม่มี API ฝั่ง Backend หรือ secret/config จริงแนบมาด้วย
- Web responsive, ไม่ใช่โปรเจกต์ React Native
- เมนูพนักงาน, QR รับอาหาร, คิว, rider job list และหลักฐานการส่งยังเป็น Demo หรือรอ contract
- Feature flags ไม่ใช่ security controls; Server ต้อง enforce permissions และ ownership เสมอ

ผลการตรวจรอบส่งมอบ: Automated tests 8 กรณี ผ่านทั้งหมด (mock API 4, Demo 2, contract 2); TypeScript, Prettier และ Vite production build ผ่าน

## Branding
ชื่อแอป PICKME — Delivery • Pickup • Reservation; โลโก้ต้นฉบับจากเจ้าของโปรเจกต์อยู่ใน public/brand/pickme-logo.webp ใช้ CSS จัดกรอบเพื่อซ่อนขอบสีดำ โดยไม่แก้รูปต้นฉบับ ไอคอนเว็บไซต์ใช้ภาพเดียวกันในกรอบ SVG. เปลี่ยนเฉพาะ branding ไม่เปลี่ยน API, บทบาท, payment integration หรือฐานข้อมูล.
"# PICKME-Frontend" 
