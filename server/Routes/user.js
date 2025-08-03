const express = require('express');
const router = express.Router();
const { getProfile, updateProfile } = require('../Controllers/userController');
const authMiddleware = require('../middlewares/authMiddleware');
const upload = require('../middlewares/upload')// 🔸 import multer middleware

// 🔹 GET ข้อมูลโปรไฟล์
router.get('/user', authMiddleware, getProfile);//ใช้ middleware ตรวจ token ก่อนถึง controller

// 🔹 PUT อัปเดตข้อมูลโปรไฟล์ + รูปภาพ
router.put('/user', authMiddleware, upload.single('image'), updateProfile);

module.exports =  router;