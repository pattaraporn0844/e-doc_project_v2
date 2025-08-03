// server/Routes/analyze.js
const express = require('express');
const router = express.Router();
const { analyzeSubject, analyzeCategory  } = require('../Controllers/analyzeController');

router.post('/analyze', analyzeSubject); // 🔁 สำหรับ ThirdStepDoc
router.post('/analyze-type', analyzeCategory);     // 🆕 สำหรับ FirstStepDoc

module.exports = router;

