const express = require('express');
const router = express.Router();
const { reserveRunningNumber} = require('../Controllers/reserveRunningNumber');

// 🔐 Middleware ตรวจสอบสิทธิ์ login หรือ role (ถ้ามี)
// const { isAuthenticated } = require('../middlewares/auth');

// ✅ จองเลขรันเอกสาร (ตอนเปิดเอกสาร ยังไม่รับเอกสาร)
router.post('/reserve',reserveRunningNumber);
// 🔸 ตัวอย่าง: POST /api/documents/running/reserve
// 🔸 body: { "user_id": 5 }
module.exports = router;
