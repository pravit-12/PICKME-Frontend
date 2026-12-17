# PICKME — Google Login (Frontend handoff)

โค้ด Frontend ใช้ **Google Identity Services (GIS)** โดยโหลด SDK ทางการและแสดงปุ่ม Google จริงเมื่อเปิดใช้งาน มีสถานะโหลด/ผิดพลาด/ลองใหม่ ใช้ได้ทั้ง Login และ Register; ไม่ใช้ Google ID token เป็น PICKME access token และไม่เก็บ ID token ใน browser storage

> สำคัญ: Backend ZIP ของทีมเวอร์ชันที่ส่งมายังไม่มี Google login routes ดังนั้นเปิด flag เป็น false ไว้ก่อน ระบบอีเมล/รหัสผ่านเดิมทำงานเหมือนเดิม ไม่ได้เปลี่ยน Backend หรือสร้างบัญชีทดสอบ Google ให้

## 1. ตั้งค่า Google Cloud
- ตั้งค่า OAuth consent screen และสร้าง OAuth client ID ชนิด **Web application** ภายใต้โปรเจกต์ของทีม
- เพิ่ม Authorized JavaScript origins ให้ตรงกับ Frontend จริง เช่น `http://localhost:5173` ตอนพัฒนา; production ใช้ HTTPS และโดเมนจริง
- ใช้ Client ID สาธารณะใน Frontend และให้ Backend ตรวจสอบ audience ด้วย Client ID เดียวกัน ห้ามใส่ client secret หรือ JWT signing secret ใน VITE_* หรือ Git
- ตั้งค่าข้อกำหนด consent/test users ตามสถานะ publishing ของโปรเจกต์

## 2. API ที่เสนอให้ทีม Backend ทำเพิ่ม (ยังไม่มีใน ZIP Backend เดิม)

Base URL ตาม VITE_API_URL เช่น http://localhost:3000/api

| Route | Request JSON | Success JSON |
|---|---|---|
| POST /login/google/challenge | {} | { "challengeId": "opaque-random-id", "nonce": "server-generated-random-nonce" } |
| POST /login/google | { "credential": "Google ID token", "challengeId": "opaque-random-id" } | { "token": "PICKME JWT", "payload": { "id": 10, "role": "CUSTOMER", "email": "..." } } |

- Challenge ต้องสุ่มบน Server, อายุสั้น, ใช้ครั้งเดียว, เก็บอย่างปลอดภัยและผูกกับคำขอเข้าสู่ระบบ; ตรวจสอบและ consume แบบ atomic เมื่อแลก credential. ควบคุม Origin/CORS ให้เฉพาะ Frontend ของทีม, ปฏิเสธ request จาก origin ที่ไม่ได้รับอนุญาต, ใช้ JSON, HTTPS, rate limit และไม่บันทึก credential/JWT ใน log
- Backend ต้องใช้ Google Auth Library เพื่อตรวจลายเซ็น ID token, issuer, audience, expiry และ nonce ให้ตรงกับ challenge; รับเฉพาะบัญชีที่ถูกอนุญาต ห้ามเชื่อข้อมูล role/email/userId ที่ Client กำหนดเอง
- เก็บ Google subject (sub) เป็น identity key แบบ unique เชื่อมกับ users.id ของ PICKME. ไม่เชื่อมบัญชีเดิมจาก email ตรงกันโดยอัตโนมัติ: ต้องยืนยันบัญชีเดิมก่อน linking. บัญชีใหม่ที่อนุญาตให้สมัครผ่าน Google ให้สร้าง CUSTOMER เท่านั้นและเก็บข้อมูลบังคับของ schema เช่น gender ด้วย flow ที่ทีมกำหนด
- บัญชีที่มีอยู่ต้องตรวจ user_status และ role จากฐานข้อมูลเหมือน /login เดิม. ให้ Server ออก JWT ของ PICKME ตาม contract เดิมพร้อม payload (id, role, email, username, firstname, lastname ตามที่มี)
- เมื่อไม่มี password hash ให้ login แบบ password ปฏิเสธอย่างถูกต้องแทน compare null
- Error ให้ตอบ non-2xx พร้อม message ที่ไม่เปิดเผยข้อมูลอ่อนไหว; Frontend จะไม่สร้าง session และให้ลองใหม่พร้อม challenge ใหม่
- หากต้องการใช้ชื่อ endpoint /auth/google อื่น ให้แก้ใน src/services/google.ts และตกลง contract ร่วมกันก่อนเปิด flag

## 3. เปิด Google Login เมื่อ Backend พร้อม
คัดลอก .env.example เป็น .env.local แล้วตั้งค่า:
```dotenv
VITE_GOOGLE_CLIENT_ID=YOUR_WEB_CLIENT_ID.apps.googleusercontent.com
VITE_ENABLE_GOOGLE_LOGIN=true
```
Restart Vite หลังแก้ env; production ต้อง rebuild. หากยังไม่พร้อมให้คง false กับ client ID ว่างเพื่อไม่แสดงปุ่มที่ทำงานไม่ได้

## 4. Checklist ก่อนเปิดจริง
- [ ] Login ด้วย Google test account ใหม่, returning account และ logout
- [ ] Existing email: ตรวจ flow linking พร้อมการยืนยันบัญชีเดิม
- [ ] ปฏิเสธ token ที่ไม่ถูกต้อง, audience ไม่ตรง, challenge หมดอายุ/ใช้ซ้ำ และ nonce ไม่ตรง
- [ ] บัญชี disabled ถูกปฏิเสธ; Google account ไม่สามารถยกระดับ role เอง
- [ ] ตรวจ popup/cancel และ mobile/desktop, network failure และ session expiry
- [ ] ทดสอบจริงใน Google Cloud test project และ Backend test DB ของทีม

ชุด tests/google-login.test.tsx ทดสอบด้วย SDK/API mock เท่านั้น ไม่ใช่การทดสอบ Google account จริง

เอกสารทางการ:
- https://developers.google.com/identity/gsi/web/reference/js-reference
- https://developers.google.com/identity/gsi/web/guides/verify-google-id-token
