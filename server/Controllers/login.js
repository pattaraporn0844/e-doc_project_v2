const bcrypt = require('bcrypt');
const db = require('../db'); //เชื่อมต่อฐานข้อมูล
const jwt = require('jsonwebtoken'); //สำหรับสร้าง JWT token

const login = async (req, res) => {
    try {
        const { username, password } = req.body;  // รับข้อมูลจากผู้ใช้

        // ตรวจสอบข้อมูลที่ผู้ใช้กรอกมา
        if (!username || !password) {
            return res.status(400).json({ message: 'กรุณากรอกข้อมูลให้ครบถ้วน' });
        }

        // ค้นหาผู้ใช้จากฐานข้อมูล  JOIN users กับ roles เพื่อเอา role_name มาด้วย
        const userQuery =  `
                SELECT users.*,roles.role_name
                FROM users
                JOIN roles ON users.role_id = roles.role_id
                WHERE users.username = ? `;

        const [rows] = await db.query(userQuery, [username]);
        const user = rows[0]; // ดึงแถวแรกจากผลลัพธ์

        // หากไม่พบผู้ใช้
        if (!user) {
            return res.status(400).json({ message: 'ไม่พบผู้ใช้ หรือชื่อผู้ใช้ไม่ถูกต้อง' });// ไม่บอกว่า username หรือ password ผิด
        }

        // ตรวจสอบสถานะผู้ใช้ ( เช่น active = true)
        if (user.active === false) {
            return res.status(403).json({ message: 'บัญชีผู้ใช้งานนี้ถูกระงับ กรุณาติดต่อผู้ดูแลระบบ' });
        }

        // ตรวจสอบรหัสผ่าน
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: 'รหัสผ่านไม่ถูกต้อง' });

            
        }

        // สร้าง JWT Token โดยเพิ่ม role_name เข้าไปด้วย
        const token = jwt.sign(
            { 
                userId: user.user_id , 
                roleId: user.role_id ,
                roleName: user.role_name, //ส่ง role_name มาด้วย
            }, 
            process.env.JWT_SECRET || 'your_secret_key', 
            { expiresIn: '1h' });

        // ส่ง JWT Token กลับไปหาผู้ใช้
        res.json({
            message: 'เข้าสู่ระบบสำเร็จ',
            token: token,
            user: {
                userId: user.user_id,
                username: user.username,
                roleId: user.role_id,
                roleName: user.role_name
            }
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'เกิดข้อผิดพลาดในระบบ' });
    }
    
};

module.exports = { login };
