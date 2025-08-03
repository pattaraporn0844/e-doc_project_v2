//อัพโหลดรูปภาพ Profile
// multer การอัปโหลดไฟล์ (file upload) จาก client ไปยัง server 
const path = require('path');
const multer = require('multer');

//กำหนด storage และชื่อไฟล์
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'upload/image/');
    },
    filename: function (req, file, cb) {
        const ext = path.extname(file.originalname); //ดึงนามสกุลไฟล์
        const filename = Date.now() + ext;           //สร้างชื่อใหม่
        cb(null, filename);                          //คืนชื่อไฟล์ให้ multer
    }
});

//กรองเฉพาะภาพ
const fileFilter = (req, file ,cb) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg'];
    if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('ประเภทไฟล์ไม่รองรับ'), false);
    }
};

const upload = multer({ storage, fileFilter});
module.exports = upload;