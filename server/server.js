// รัน Server
const express = require('express')
const morgan = require('morgan')
const bodyParser = require('body-parser')
const cors = require('cors')
const path = require('path')

const registerRoutes = require('./Routes/register')
const loginRoutes = require('./Routes/login')
const dataDocumentRoutes = require('./Routes/dataDocument')
const idDocumentRoutes = require("./Routes/id_document")
const runningNumberDocRoutes = require('./Routes/runningNumberDoc')
const userRoutes = require('./Routes/user')
const receiveDocumentRoutes = require('./Routes/receiveDocument')
const groupUserRoutes = require('./Routes/groupUser')
const sentDocumentRoutes = require('./Routes/sentDocument')
const receiveAndSendDocumentRoutes = require('./Routes/receiveAndSent')
const SentDocumentsRoleUserRoutes = require('./Routes/roleUser')


// ⭐⭐⭐ เพิ่ม Analyze Route ⭐⭐⭐
const analyzeRoutes = require('./Routes/analyze')

const app = express();
// Middleware
app.use(bodyParser.json());
app.use(cors());
app.use(morgan('dev'));

//บอก Express ให้เสิร์ฟไฟล์ในโฟลเดอร์ upload ผ่าน URL ที่ขึ้นต้นด้วย /uploads
app.use('/uploads', express.static(path.join(__dirname, 'upload')));


//ใช้งาน Router
app.use('/api', registerRoutes)  //http://localhost:5000/api/register
app.use('/api', loginRoutes)  //http://localhost:5000/api/login
app.use('/api', dataDocumentRoutes) // http://localhost:5000/api/documents
app.use("/api",idDocumentRoutes)
app.use("/api/documents/running", runningNumberDocRoutes)// http://localhost:5000/api/documents/running/reserve
app.use("/api", userRoutes) //http://localhost:5000/api/user ดึง Profile
app.use("/api/documents", receiveDocumentRoutes)// http://localhost:5000/api/documents/receive
app.use('/api/contact', groupUserRoutes) //http://localhost:5000/api/contact/roleUser
app.use('/api', sentDocumentRoutes)//http://localhost:5000/api/sent
app.use('/api/document',receiveAndSendDocumentRoutes);//http://localhost:5000/api/document/receive-send
app.use('/api/documents',SentDocumentsRoleUserRoutes);//http://localhost:5000/api/documents/user/5


// ⭐⭐⭐ เพิ่มเส้นทาง Analyze ⭐⭐⭐  ใช้งานทั้ง /api/analyze และ /api/analyze-type
app.use('/api', analyzeRoutes)          // http://localhost:5000/api/analyze 


app.listen(5000,()=> console.log('Server is Running on port 5000'))