const express = require('express');
const router = express.Router();
const { login } = require('../Controllers/login');

router.post('/login', login)


module.exports = router  //เพื่อให้ไฟล์อื่นเข้าถึงได้