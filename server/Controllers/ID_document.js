const connection = require("../db")
const moment = require("moment");

// ✅ ดึงข้อมูลเอกสารตาม document_id
exports.getDocumentById = async (req, res) => {
    try {
        const { id } = req.params; // ดึงค่า document_id จาก URL
        console.log("📌 กำลังดึงเอกสาร ID:", id);

        // คำสั่ง SQL ค้นหาเอกสารจาก 2 ตาราง
        const sql = `
            SELECT d.document_id, d.title, d.document_date, d.created_at, d.update_at, d.path_pdf,
                   dd.document_no, dd.to_whom, dd.from_whom, dd.signed_by, dd.fast_level
            FROM document d
            LEFT JOIN documentdetails dd ON d.document_id = dd.document_id
            WHERE d.document_id = ?;
        `;

        const [rows] = await connection.query(sql, [id]);

        if (rows.length === 0) {
            return res.status(404).json({ message: "ไม่พบเอกสาร" });
        }

        // จัดรูปแบบวันที่
        const document = {
            ...rows[0],
            document_date: moment(rows[0].document_date).format("DD/MM/YYYY"),
            created_at: moment(rows[0].created_at).format("DD/MM/YYYY"),
            update_at: moment(rows[0].update_at).format("DD-MM-YYYY HH:mm:ss"),
            fast_level: !rows[0].fast_level || rows[0].fast_level === "-" ? "ปกติ" : rows[0].fast_level,
            pdf_url: rows[0].path_pdf ? `http://localhost:5000/uploads/${rows[0].path_pdf}` : null

        };

        res.json(document); // ส่งข้อมูลเอกสารให้ frontend

    } catch (error) {
        console.error("❌ Error fetching document by ID:", error);
        res.status(500).json({ error: error.message });
    }
};