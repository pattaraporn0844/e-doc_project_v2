// const mysql2 = require('mysql2/promise'); // ใช้ mysql2/promise สำหรับ Promise API
// const dotenv = require('dotenv');

// dotenv.config({ path: './.env' });

// // สร้างการเชื่อมต่อฐานข้อมูลแบบ Pool
// const connection = mysql2.createPool({
//     host: process.env.DATABASE_HOST,
//     user: process.env.DATABASE_USER,
//     password: process.env.DATABASE_PASSWORD,
//     database: process.env.DATABASE,
//     waitForConnections: true,
//     connectionLimit: 10 ,
//     queueLimit: 0
// });

// // ทดสอบการเชื่อมต่อ
// (async () => {
//     try {
//         const [rows] = await connection.query('SELECT 1'); // Query ทดสอบ
//         console.log('MySQL connected successfully!');
//     } catch (error) {
//         console.error('Database connection failed:', error.message);
//     }
// })();

// module.exports = connection;

const mysql2 = require('mysql2/promise');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.resolve(__dirname, '.env') });

// ✅ ทดสอบว่าโหลดค่า env สำเร็จหรือไม่
console.log('📦 Loaded DB user:', process.env.DATABASE_USER);

const connection = mysql2.createPool({
    host: process.env.DATABASE_HOST,
    user: process.env.DATABASE_USER,
    password: process.env.DATABASE_PASSWORD,
    database: process.env.DATABASE,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

(async () => {
    try {
        const [rows] = await connection.query('SELECT 1');
        console.log('MySQL connected successfully!');
    } catch (error) {
        console.error('Database connection failed:', error.message);
    }
})();

module.exports = connection;


