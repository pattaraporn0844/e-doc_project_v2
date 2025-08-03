const connection = require("../db"); // เชื่อมต่อ database
const moment = require("moment");

// ✅ รวมข้อมูลจาก `document` + `documentdetails`
exports.getAllDocumentsWithDetails = async (req, res) => {
    try {
        console.log("Fetching documents with details...");

        // คำสั่ง SQL ดึงข้อมูลจาก 2 ตาราง 
        // // แสดงเฉพาะเอกสารที่ยังไม่ถูกจองเลข
        const sql = `
            SELECT d.document_id, d.title, d.document_date, d.created_at, d.update_at, d.path_pdf,
                   dd.document_no, dd.to_whom, dd.from_whom, dd.signed_by, dd.fast_level,
                   dr.status, dr.running_number
            FROM document d
            LEFT JOIN documentdetails dd ON d.document_id = dd.document_id
            LEFT JOIN document_running_numbers dr ON d.document_id = dr.document_id
            ORDER BY d.document_date DESC;
        `;

        const [rows] = await connection.query(sql);

        if (rows.length === 0) {
            return res.status(404).json({ message: "ไม่มีเอกสารในระบบ" });
        }

        // จัดรูปแบบวันที่
        const formattedRows = rows.map(row => ({
            ...row,
            document_date: moment(row.document_date, "DD-MM-YYYY").subtract(543, 'years').format("DD-MM-YYYY"),
            created_at: moment(row.created_at).format("DD-MM-YYYY HH:mm"),
            update_at: moment(row.update_at).format("DD-MM-YYYY HH:mm:ss"),
            fast_level: !row.fast_level || row.fast_level === "-" ? "ปกติ" : row.fast_level,
            //สร้าง URL เต็มของ PDF
            pdf_url: row.path_pdf ? `http://localhost:5000/uploads/${row.path_pdf}` : null
        }));

        res.json(formattedRows); // ส่งข้อมูลให้ frontend

    } catch (error) {
        console.error("❌ Error fetching documents with details:", error);
        res.status(500).json({ error: error.message });
    }
};
