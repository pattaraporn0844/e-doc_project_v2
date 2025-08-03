const express = require('express')
const router = express.Router()
const {register} = require('../Controllers/register')


router.post('/register', register)



module.exports = router //เพื่อให้ไฟล์อื่นเข้าถึงได้