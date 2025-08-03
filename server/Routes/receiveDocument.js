const express = require('express')
const router = express.Router();
const receiveController = require('../Controllers/receiveDocument');

//POST: รับเอกสารและบันทึกข้อมูล
router.post('/receive',receiveController.saveReceivedDocument);

//GET: ดึงเอกสารที่รับแล้วบันทึก
router.get('/receive/get',receiveController.getReceiveDocument);

module.exports = router;