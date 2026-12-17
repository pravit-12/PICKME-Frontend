# ข้อตกลงและข้อจำกัด API

อ้างอิงจาก Delivery-Project-API-main (2).zip ที่ส่งมา ตรวจสอบ route/controller จากโค้ดเท่านั้น ไม่ได้รันฐานข้อมูลและไม่ได้ทำธุรกรรม Stripe จริง

| ส่วน | Endpoint ที่เตรียมไว้ | ข้อจำกัด |
|---|---|---|
| บัญชี | POST /login, /register, /forgot-password, /verify-otp, /reset-password | รอทดสอบกับ Backend |
| ร้านอาหาร | GET /restaurants, /restaurants/:id | รอทดสอบ GET controllers |
| เมนูอาหาร | GET /restaurants/:id/menus; POST/PUT/DELETE /menus/:id; PUT /menus/:id/status | การแก้/เพิ่ม/ลบจริงขึ้นกับสิทธิ์ Partner; ยังไม่รวมจัดการรูป/ตัวเลือกเมนูเต็มรูปแบบ |
| ตะกร้า | GET/POST/DELETE /user/cart | API เพิ่มจำนวน และล้างตะกร้าทั้งหมด; ลด/ลบรายเมนูมีใน Demo เท่านั้น |
| ที่อยู่ | GET/POST /user/address; PUT/DELETE /user/address/:id | ใช้พิกัดเพื่อคำนวณค่าส่ง |
| Checkout | POST /checkout/summary | ใช้ยอดจาก Server; ระบบรับอาหารที่ร้านและส่วนลดจริงยังต้องประสาน API |
| Stripe | POST /user/create-payment-intent, POST /user/order | API ปัจจุบันมีข้อผิดพลาดด้านการสร้าง PaymentIntent และยอดยังไม่ตรงกับ Checkout; ไม่เปิดตัดเงินจริง |
| คำสั่งซื้อ | GET /user/order, /orders/:id, /restaurant/orders; PUT /user/order/:id/status | ต้องยืนยันสถานะและสิทธิ์ Partner/Restaurant ให้สอดคล้อง |
| จองโต๊ะ | GET /restaurants/:id/table, /reservations; POST /reservations; PUT /reservations/:id/status; DELETE /reservations/:id | ต้องตรวจสอบการแสดงเฉพาะรายการตามบัญชีและสิทธิ์ร้าน |
| โปรโมชัน | GET/POST /promotions, PUT/DELETE /promotions/:id; GET/POST /coupons | ส่วนลด Demo; รอ API checkout คำนวณส่วนลดจริงให้ครบ |
| โปรไฟล์/แจ้งเตือน/โปรด/รีวิว | PUT /users/:id; GET/PATCH/DELETE /notification; GET/POST /favorites/menus; POST /reviews | รอทดสอบ API จริง |
| คิวรับอาหาร / QR | Demo เท่านั้น | ต้องการ API สร้างคิว/QR และตรวจสอบรับอาหาร |
| พนักงาน | Demo เท่านั้น | ต้องการ API พนักงานและสิทธิ์พนักงาน |
| ไรเดอร์ | GET /my-earnings, /my-penalties, /deliveries/:id | งานว่าง/งานของไรเดอร์/รับงาน/อัปเดตตำแหน่งและหลักฐาน: ต้องให้ Backend จัดให้ครบก่อนเปิดใช้งานจริง; แผนที่จำลองใน Demo |
| รายงาน | คำนวณจาก GET /restaurant/orders | ไม่ใช่รายงานบัญชีเต็มรูปแบบ |
| Admin | GET /dashboard, /users, /restaurants, /platform-settings; PATCH /change-status/:id; PUT /restaurants/:id/approve, /platform-settings | จัดการผู้ใช้ ร้านและค่าคอมมิชชันเบื้องต้น; ไม่ครบทุก API Admin |

## สิ่งที่ต้องประสานทีม Backend ก่อนใช้งานจริง

- ตรวจสอบการเริ่มระบบและ middleware/สิทธิ์ของทุกบทบาท รวมถึง owner checks และการโหลดรายการเฉพาะบัญชี
- ให้ API checkout คำนวณยอด ราคา ส่วนลด ค่าส่ง และยอด PaymentIntent จากข้อมูลฝั่ง server ที่เชื่อถือได้และสัมพันธ์กับผู้ใช้/คำสั่งซื้อ
- เพิ่มแก้จำนวนและลบรายการในตะกร้าทีละเมนู
- เพิ่ม workflow รับที่ร้าน คิว และ QR พร้อมการตรวจสอบรหัสอย่างปลอดภัย
- เพิ่มรายการงานว่างและงานส่วนตัวไรเดอร์, รับงาน, อัปเดตสถานะ, ตำแหน่ง, และอัปโหลดภาพ พร้อม API สถานะที่สอดคล้องกัน
- ตกลงการกู้คืนออเดอร์ที่ชำระแล้วเมื่อการบันทึกล้มเหลว และการจัดการ refund
- เก็บคีย์ลับในไฟล์ environment ฝั่ง server เท่านั้น ถ้าเคยเผยแพร่คีย์ลับ ให้เปลี่ยนคีย์ใหม่และเพิกถอนคีย์เดิม

ไม่ได้แก้ไฟล์ Backend ของทีมในการส่งงานนี้

## การเปิด feature gates ใน v3 Team

ค่าเริ่มต้นเป็น API-first; ไม่ใช้ข้อมูลตัวอย่างเมื่อเซิร์ฟเวอร์ตอบผิดพลาด

- VITE_ENABLE_DEMO=true: เฉพาะ development mode เท่านั้น
- VITE_ENABLE_VERIFIED_PRIVATE_LISTS=true: เปิดหลังทีม Backend ตรวจสอบการแยกข้อมูลตามบัญชี/ร้าน และการจัดการผู้ใช้โดย Admin แล้วเท่านั้น ที่อยู่/การจอง/ผู้ใช้งานจะยังไม่เรียก API เมื่อปิด flag
- VITE_ENABLE_TEST_PAYMENTS=true พร้อม publishable key แบบ pk_test_ และ private lists ที่ผ่านการตรวจ: Stripe ทดสอบเท่านั้น
- ไม่รองรับกุญแจ live mode ในเวอร์ชันนี้

API mode มีการทดสอบด้วย mocked API และแยก account ใน sessionStorage ต่อ browser tab; route guards ไม่ทดแทน authorization ของ Server
การแสดงรายละเอียดออเดอร์ร้านใช้รายการออเดอร์ของร้าน (/restaurant/orders) และเลือกรายการจากผลตอบกลับ ไม่ใช้ endpoint รายละเอียดของลูกค้า
src/services/contracts.ts ตรวจ/แปลง decimal และยอด Checkout สำคัญก่อนนำขึ้น UI

### งานค้างสำหรับ API team

1. ยืนยัน API endpoints ที่ใช้ในโหมดจริงและแก้ handler ที่ยังไม่พร้อมให้รันได้ใน test environment ของทีม
2. ให้ private lists ตอบรายการเฉพาะผู้ที่มีสิทธิ์และข้อมูลที่จำเป็น; ตรวจ role/owner ทุก mutation ก่อนเปิด flag
3. ตกลง endpoint เปลี่ยนจำนวน/ลบรายเมนู, checkout quote, pickup/queue/QR, rider jobs/history/proof, employee management ตาม API contract ที่ทีมกำหนด ไม่ควรเดา URL จาก UI
4. Checkout และ Stripe เปลี่ยนเป็น server-owned order/quote, ตรวจสอบความสัมพันธ์และสถานะการชำระเงินบน Server, webhook/reconciliation/idempotency และ refund ก่อนใช้งานจริง
5. ตรวจ API response ที่ส่งให้บัญชี Admin, Partner, Rider และ Customer ว่าไม่มีข้อมูลที่ไม่เกี่ยวข้อง

ทดสอบ API จากข้อมูลจำลองเท่านั้น ไม่ได้แก้ Backend, ไม่ได้เข้าฐานข้อมูลจริง และไม่ใช้คีย์ลับที่อยู่ในไฟล์ Backend

## Google Login (v3.2)

Backend เดิมยังไม่มี routes นี้: Frontend เตรียม POST /login/google/challenge และ POST /login/google ตาม contract ที่เสนอใน GOOGLE-LOGIN.md โดยปิด VITE_ENABLE_GOOGLE_LOGIN จนกว่าทีมจะเพิ่มและทดสอบ API แล้ว
