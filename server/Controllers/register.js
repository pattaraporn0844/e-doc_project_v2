const bcrypt = require('bcrypt');
const db = require('../db');

const register = async (req, res) => {
    try {
        const { username, email, branch, faction_position, password } = req.body; // รับข้อมูลจากหน้าบ้าน

        // ตรวจสอบข้อมูล
        if (!username || !email || !branch || !faction_position || !password) {
            return res.status(400).json({ message: 'กรอกข้อมูลให้ครบถ้วน' });
        }

        // ดึงค่า role_id จากตาราง roles ที่มี role_name = 'User'
        const roleName = 'User';
        const [roleResult] = await db.query('SELECT role_id FROM roles WHERE role_name = ?', [roleName]);
        if (roleResult.length === 0) {
            return res.status(400).json({ message: `ไม่พบบทบาทผู้ใช้งาน (${roleName}) ในระบบ` });
        }
        const defaultRoleId = roleResult[0].role_id; // ดึง role_id ที่ตรงกับ role_name = 'User'

        // เข้ารหัสผ่าน (Hash password)
        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(password, saltRounds);

        // เก็บข้อมูลลงในฐานข้อมูล
        await db.query(
            'INSERT INTO users (username, email, branch, faction_position, password, role_id) VALUES (?, ?, ?, ?, ?, ?)',
            [username, email, branch, faction_position, hashedPassword, defaultRoleId]
        );

        res.status(201).json({ message: 'ลงทะเบียนสำเร็จ' });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'เกิดข้อผิดพลาดในระบบ' });
    }
};

module.exports = { register };
