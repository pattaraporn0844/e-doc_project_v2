const db = require('../db');

// ฟังก์ชันแปลงวันที่ไทย
function formatThaiDate(dateString) {
    const date = new Date(dateString);
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = (date.getFullYear() + 543).toString();
    return `${day}/${month}/${year}`;
}

// ฟังก์ชันแปลงเวลา
function formatTime(dateString) {
    const date = new Date(dateString);
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    return `${hours}:${minutes}`;

}


////ดึงข้อมูลไปใช้ในหน้า Home    status is null
const getSentDocumentsByUserHome = async (req, res) => {
    const userId = req.params.userId;

    try {
        const [rows] = await db.execute(`
      SELECT 
        sd.*, 
        rd.title, 
        rd.fast_level
      FROM sent_document sd
      JOIN receive_document rd ON sd.receive_id = rd.receive_id
      LEFT JOIN document d ON rd.document_id = d.document_id
      WHERE sd.user_id = ? AND sd.status IS NULL
      ORDER BY sd.sent_at DESC
    `, [userId]);

        const formattedDocs = rows.map(doc => ({
            ...doc,
            sent_date: formatThaiDate(doc.sent_at),
            sent_time: formatTime(doc.sent_at),
            pdf_url: doc.path_pdf ? `http://localhost:5000/uploads/${doc.path_pdf}` : null,
        }));

        res.json(formattedDocs);
    } catch (error) {
        console.error("Error fetching sent documents:", error);
        res.status(500).json({ message: "Server error" });
    }
};


//ดึงข้อมูลไปใช้ในหน้า Inbox ใน role User
const getSentDocumentsByUser = async (req, res) => {
    const userId = req.params.userId;

    try {
        const [rows] = await db.execute(`
        SELECT 
                sd.*, 
                rd.title, 
                rd.date_in, 
                rd.fast_level,
                rd.document_no,
                rd.to_whom,
                rd.from_whom,
                rd.signed,
                drn.running_number,
                d.path_pdf
            FROM sent_document sd
            JOIN receive_document rd ON sd.receive_id = rd.receive_id
            LEFT JOIN document_running_numbers drn ON rd.receive_id = drn.receive_id
            LEFT JOIN document d ON rd.document_id = d.document_id
            WHERE sd.user_id = ?
            ORDER BY sd.sent_at DESC
        `, [userId]);

        // แปลงวันที่และเวลาในแต่ละเอกสารก่อนส่งออก
        const formattedDocs = rows.map(doc => ({
            ...doc,
            sent_date: formatThaiDate(doc.sent_at),
            sent_time: formatTime(doc.sent_at),
            pdf_url: doc.path_pdf ? `http://localhost:5000/uploads/${doc.path_pdf}` : null,
            received_at: formatThaiDate(doc.received_at),

        }));

        res.json(formattedDocs);
    } catch (error) {
        console.error("Error fetching sent documents:", error);
        res.status(500).json({ message: "Server error" });
    }
};


//ดึงเอกสารที่ role User ได้รับตาม id หรือเอาไปใช้ในหน้า DocumentViewer
const getSentDocumentRoleUserByReceiveId = async (req, res) => {
    const receiveId = req.params.receiveId;
    const userId = req.params.userId;
    try {
        const [rows] = await db.execute(`
            SELECT 
                rd.*, 
                sd.sent_at, 
                sd.format_send,
                drn.running_number, 
                u.username,
                d.path_pdf
            FROM receive_document rd
            INNER JOIN sent_document sd ON rd.receive_id = sd.receive_id
            LEFT JOIN document_running_numbers drn ON rd.receive_id = drn.receive_id
            LEFT JOIN users u ON drn.user_id = u.user_id
            LEFT JOIN document d ON rd.document_id = d.document_id
            WHERE rd.receive_id = ?  AND sd.user_id = ?
        `, [receiveId, userId]);

        if (rows.length === 0) {
            return res.status(403).json({ message: "คุณไม่มีสิทธิ์เข้าถึงเอกสารนี้" });
        }

        const formattedDoc = {
            ...rows[0], // เพราะรับแค่รายการเดียว
            sent_date: formatThaiDate(rows[0].sent_at),
            sent_time: formatTime(rows[0].sent_at),
            document_date: formatThaiDate(rows[0].document_date),
            pdf_url: rows[0].path_pdf ? `http://localhost:5000/uploads/${rows[0].path_pdf}` : null,
        };

        res.json(formattedDoc);


    } catch (error) {
        console.error("❌ ดึงเอกสารผิดพลาด:", error);
        res.status(500).json({ message: "เกิดข้อผิดพลาดจากเซิร์ฟเวอร์", error });
    }
};


//status view ในการเปิดเอกสารดู
const markAsViewed = async (req, res) => {
    const { user_id, receive_id } = req.body;
    try {
        await db.query(`
      UPDATE sent_document
      SET status = 'view'
      received_at = NOW()
      WHERE user_id = ? AND receive_id = ? AND status IS NULL
    `, [user_id, receive_id]);

        res.json({ message: "Document marked as viewed." })
    } catch (error) {
        console.error("Error marking as viewed:", error);
        res.status(500).json({ error: "Failed to update document status." });
    }

};

//status received ในการกดรับเอกสาร
const markAsReceived = async (req, res) => {
    const { user_id, receive_id } = req.body;

    try {
        await db.query(`
      UPDATE sent_document
      SET status = 'received',
          received_at = NOW()
      WHERE user_id = ? AND receive_id = ? 
    `, [user_id, receive_id]);

        res.json({ message: "Document marked as received." });

    } catch (error) {
        console.error("Error marking as received:", error);
        res.status(500).json({ error: "Failed to update document status to received." });
    }
};


//ดึงข้อมูลวันเวลาเลขรับเมื่อรับเอกสารแล้ว
const getReceivedSignature = async (req, res) => {
    const { user_id, receive_id } = req.params;

    try {
        const [rows] = await db.query(`
      SELECT 
        sd.received_at,
        drn.running_number,
        u.faction_position
      FROM sent_document sd
      JOIN receive_document rd ON sd.receive_id = rd.receive_id
      JOIN document_running_numbers drn ON rd.receive_id = drn.receive_id
      JOIN users u ON sd.user_id = u.user_id
      WHERE sd.user_id = ? AND sd.receive_id = ? AND sd.status = 'received'
    `, [user_id, receive_id]);

        if (rows.length === 0) {
            return res.status(404).json({ message: "No received document found." });
        }

        const doc = rows[0];

        res.json({
            received_date: formatThaiDate(doc.received_at),
            received_time: formatTime(doc.received_at),
            running_number: doc.running_number,
            faction_position: doc.faction_position
        })


    } catch (error) {
        console.error("Error fetching received info:", error);
        res.status(500).json({ error: "Failed to fetch received document info." });
    }
};


module.exports = {
    getSentDocumentsByUserHome,
    getSentDocumentsByUser,
    getSentDocumentRoleUserByReceiveId,
    markAsViewed,
    markAsReceived,
    getReceivedSignature
};
