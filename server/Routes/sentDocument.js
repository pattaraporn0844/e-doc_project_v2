const express = require('express');
const router = express.Router();
const sentDocumentController = require('../Controllers/sentDocument');

router.post('/sent',sentDocumentController.createSentDocument);
router.get('/sent/get',sentDocumentController.getAllSentDocument);
router.get('/sent/receive/:id',sentDocumentController.getSentDocumentByReceiveId);

module.exports = router;