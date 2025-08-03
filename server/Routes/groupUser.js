const express = require('express'); 
const router = express.Router();
const groupController = require('../Controllers/groupController');

router.get('/roleUser',groupController.getAllUsers);//ดึงผู้ใช้ role 'User'
router.post('/create-group',groupController.createGroupWithMember) // ใช้สร้างกลุ่มพร้อมสมาชิก
router.get('/get-group',groupController.getGroupWithMembers)//ดึงข้อมูลกลุ่มพร้อมสมาชิกที่สร้าง
router.put('/get-group/:group_id', groupController.updateGroupWithMember); // แก้ไขกลุ่ม
router.delete('/get-group/:group_id', groupController.deleteGroup); // ลบกลุ่ม
module.exports = router;