const jwt = require("jsonwebtoken")

const authMiddleware = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];// ดึง token จาก Bearer <token>

    if (!token) {
        return res.status(401).json({ message: 'ไม่พบ token ในคำขอ'});
    }

    jwt.verify(token, process.env.JWT_SECRET || 'your_secret_key',(err, decoded) => {
        if (err) {
             console.log("JWT verify error:", err); // 👈 เพิ่ม debug
            return res.status(403).json({ message: 'token ไม่ถูกต้องหรือหมดอายุ'});
        }

        //เพิ่มข้อมูลผูใช้ได้จาก token ไปไว้ใน req.user เพื่อใช้งานใน controller ต่อ
        req.user = decoded;
        next();
    });

};

module.exports = authMiddleware;