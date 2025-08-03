const express = require('express')
const router = express.Router();
const { getSentDocumentsByUserHome, 
    getSentDocumentsByUser, 
    getSentDocumentRoleUserByReceiveId, 
    markAsViewed,
    markAsReceived,
    getReceivedSignature } = require('../Controllers/roleUser');

//ดึงข้อมูลเอกสารทั้งหมดที่ Role user ได้รับ Inbox
router.get("/user/:userId", getSentDocumentsByUser);// http://localhost:5000/api/documents/user/5

//สำหรับดึงเอกสารไปใช้ในหน้า Home คือ status ต้องเป็น null
router.get("/user/home/:userId",getSentDocumentsByUserHome);// http://localhost:5000/api/documents/user/home/5

//ดึงข้อมูลเอกสารที่ Role user ได้รับ เฉพาะเอกสาร receive_id 
router.get("/user/sent/:userId/:receiveId", getSentDocumentRoleUserByReceiveId);
//http://localhost:5000/api/documents/user/sent/:userId/:receiveId

//อัพเดต status view
router.patch("/user/view", markAsViewed); // http://localhost:5000/api/documents/user/view

//อัพเดต status received
router.patch("/user/received", markAsReceived); //http://localhost:5000/api/documents/user/received


//ดึงข้อมูลเวลา user กดรับเอกสารสำเร็จ
router.get("/user/received/:user_id/:receive_id", getReceivedSignature);
//http://localhost:5000/api/documents/user/received/:user_id/:receive_id

module.exports = router;
