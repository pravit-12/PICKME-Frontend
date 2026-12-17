# PICKME Handoff — แผนแบ่งงานสำหรับทีม

## เป้าหมาย

ใช้โค้ดใน ZIP นี้เป็นฐาน Frontend ที่ทีมเปิดแก้ไขได้โดยไม่ต้องเริ่ม UI ใหม่ แยกงานตามบทบาท และทดสอบ API กับฐานข้อมูลทดสอบของทีมจริงก่อนเปิดใช้งาน

## ลำดับการเชื่อมระบบ

| ลำดับ | เจ้าของงานที่แนะนำ | สิ่งที่ต้องทำ / Acceptance criteria |
|---|---|---|
| 1 | Backend + Frontend | Backend start ได้, migrations และบัญชีทดสอบครบ 4 role; Login ส่ง account/token; logout และ session expiry ทำงาน |
| 2 | Backend + Frontend Customer | รายการร้าน/เมนู/ค้นหา/ตัวเลือกเมนูและรูป; เปิดร้านแล้วแสดงเฉพาะที่อนุมัติ; เพิ่มเมนูในตะกร้าจาก API |
| 3 | Backend + Frontend Customer | API ตะกร้าปรับจำนวนและลบต่อรายการ, ยืนยัน owner scope; UI/ราคา/stock อัปเดตและ reload ได้ |
| 4 | Backend + Frontend Customer | API ที่อยู่/จองโต๊ะคืนเฉพาะข้อมูลที่บัญชีมีสิทธิ์; เปิด flag private lists เมื่อผ่าน test เท่านั้น |
| 5 | Backend + Frontend Payment | Checkout คำนวณราคาและส่วนลดจาก Server; Stripe test payment ยอดตรง, webhook/idempotency/reconciliation/refund; ไม่สร้างออเดอร์ซ้ำ |
| 6 | Backend + Frontend Partner | Dashboard/เมนู/ออเดอร์/รับออเดอร์/พร้อมส่ง/จองโต๊ะ; สิทธิ์ร้านและลำดับสถานะถูกต้อง |
| 7 | Backend + Frontend Rider | รายการงานว่าง, งานของบัญชี, รับงาน, สถานะ, ตำแหน่ง, upload proof; จัดส่งจนสำเร็จแล้วรายได้ถูกต้อง |
| 8 | Backend + Frontend | Pickup/queue/QR validation, employee roles; เชื่อม service ตาม contract ที่ตกลง |
| 9 | QA / DevOps | End-to-end กับ API และ Stripe test mode, ตรวจ responsive, error/loading/empty states, session/roles, CI, HTTPS และ deploy แยก environment |

## Definition of done

- [ ] สร้างบัญชีและข้อมูลทดสอบที่ทีมควบคุม
- [ ] Login จริงทุกบทบาทใน test environment
- [ ] Google Login: เพิ่ม challenge/exchange API, ตั้งค่า Google Client ID และทดสอบบัญชีจริงตาม GOOGLE-LOGIN.md ก่อนเปิด flag
- [ ] ไม่มีข้อมูลส่วนตัวหรือ secret ใน Frontend / Git
- [ ] อ่านและแก้เฉพาะข้อมูลที่บทบาทและบัญชีมีสิทธิ์
- [ ] Checkout/ชำระ test payment/สร้างออเดอร์สำเร็จและไม่ซ้ำ
- [ ] ร้านรับออเดอร์ → ไรเดอร์ส่ง → ลูกค้าติดตามได้
- [ ] จองโต๊ะและรับที่ร้านผ่าน service จริง
- [ ] ตรวจกรณี Server timeout, หมด stock, ถูกปฏิเสธ, หมด session
- [ ] ทดสอบบนหน้าจอมือถือและ desktop ด้วยข้อมูลจริงจาก test database
- [ ] Build และ CI ผ่าน; ตรวจสอบทุก feature gate ก่อนเปิดใช้งาน
- [ ] ไม่เปิด live payment จนกว่าทีมจะผ่านการตรวจสอบแบบ end-to-end

## จุดเริ่มทำงานของแต่ละคน

- Customer: src/pages/customer/ และ src/pages/shared/Reservations.tsx, Orders.tsx
- Restaurant: src/pages/restaurant/ และ src/pages/shared/Orders.tsx
- Rider: src/pages/rider/
- Admin: src/pages/admin/
- API: src/services/api.ts, contracts.ts, features.ts, session.ts
- Shared UI: src/ui.tsx, src/styles.css
- QA: tests/

หมายเหตุ: โค้ดที่ส่งเป็น Web Frontend ไม่ได้รวม backend server/schema ใหม่ และไม่ใช่ React Native app
