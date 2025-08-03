const db = require('../db');

//ดึงข้อมูลผู้ใช้จากการลงทะเบียน
const getProfile = async (req, res) => {
    try {
        const userId = req.user.userId;

        const query = `
            SELECT
                users.user_id,
                users.username,
                users.email,
                users.branch,
                users.faction_position,
                users.image_path
                FROM users 
                WHERE user_id = ?`;

        const [rows] = await db.query(query, [userId]);

        if (rows.length === 0) {
            return res.status(404).json({ message: 'ไม่พบข้อมูลผู้ใช้' });
        }
        res.json(rows[0]); //ส่งข้อมูล user กลับไป

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'เกิดข้อผิดพลาดในระบบ' });

    }
};


//แก้ไข Profile หรือ upload รูปภาพโปรไฟล์
const updateProfile = async (req, res) => {
    try {
        const userId = req.user.userId;

        // ดึงข้อมูลปัจจุบันจาก DB
        const [users] = await db.query(`SELECT * FROM users WHERE user_id = ?`, [userId]);
        if (users.length === 0) {
            return res.status(404).json({ message: 'ไม่พบผู้ใช้' });
        }

        const currentUser = users[0];

        //ใช้ค่าที่ส่งมา หรือ fullback เป็นค่าปัจจุบัน
        const username = req.body.username || currentUser.username;
        const email = req.body.email || currentUser.email;
        const branch = req.body.branch || currentUser.branch;
        const faction_position = req.body.faction_position || currentUser.faction_position;

         // ถ้ามีอัปโหลดรูปใหม่ ใช้ path ใหม่, ถ้าไม่มีก็ใช้ path เดิม
        let imagePath = currentUser.image_path;
        if (req.file) {
            imagePath = `/upload/image/${req.file.filename}`;
        }

        //อัปเดตฐานข้อมูล
        const query = `
            UPDATE users 
            SET username = ?, email = ?, branch = ?, faction_position = ?, image_path = ?
            WHERE user_id = ?
        `;
        await db.query(query, [
            username,
            email,
            branch,
            faction_position,
            imagePath,
            userId,
        ]);

        res.json({ message: 'อัปเดตโปรไฟล์สำเร็จ'});
    } catch (error) { 
        console.error(error);
        res.status(500).json({ message: 'เกิดข้อผิดพลาดในระบบ'})
    }
};



module.exports = { getProfile, updateProfile };