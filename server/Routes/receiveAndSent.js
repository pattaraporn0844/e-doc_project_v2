const express = require('express');
const router = express.Router();
const receiveAndSendDocumentController = require('../Controllers/receiveAndSentDocument')

// POST: รับและส่งออกเอกสารในคำสั่งเดียว
router.post('/receive-send',receiveAndSendDocumentController.receiveAndSendDocument);

module.exports = router;