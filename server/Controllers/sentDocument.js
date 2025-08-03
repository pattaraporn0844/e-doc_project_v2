const db = require('../db');
const nodemailer = require('nodemailer');
require('dotenv').config(); // โหลด .env

// POST: สำหรับส่งออกเอกสารและแจ้งเตือนทางอีเมล
exports.createSentDocument = async (req, res) => {
    const { receive_id, user_id, format_send } = req.body;

    if (!receive_id || !user_id || !format_send) {
        return res.status(400).json({ message: "ส่งข้อมูลไม่ครบถ้วน" });
    }

    if (!Array.isArray(user_id)) {
        return res.status(400).json({ message: "user_id ควรเป็น array" });
    }

    try {
        // Insert ลง sent_document ทีละ user
        const insertPromises = user_id.map(uid => {
            return db.execute(
                `INSERT INTO sent_document (receive_id, user_id, format_send)
                 VALUES (?, ?, ?)`,
                [receive_id, uid, format_send]
            );
        });

        const results = await Promise.all(insertPromises);
        const insertedIds = results.map(r => r[0].insertId);

        // อัปเดตสถานะเอกสารใน document_running_numbers
        const [updateResult] = await db.execute(
            `UPDATE document_running_numbers
             SET status = 'sent'
             WHERE receive_id = ?`,
            [receive_id]
        );

        if (updateResult.affectedRows === 0) {
            return res.status(400).json({ message: 'ไม่พบ receive_id ที่ต้องการ update' });
        }

        // ดึงข้อมูลเอกสาร
        const [docResults] = await db.execute(
            `SELECT title, fast_level FROM receive_document WHERE receive_id = ?`,
            [receive_id]
        );

        if (docResults.length === 0) {
            return res.status(404).json({ message: "ไม่พบข้อมูลเอกสารใน receive_document" });
        }

        const { title, fast_level } = docResults[0];

        // ดึงอีเมลและชื่อของผู้รับทั้งหมด
        const [emailResults] = await db.query(
            `SELECT email, username FROM users WHERE user_id IN (${user_id.map(() => '?').join(',')})`,
            user_id
        );

//         // ตั้งค่า nodemailer
//         const transporter = nodemailer.createTransport({
//             service: 'gmail',
//             auth: {
//                 user: process.env.EMAIL_USER,
//                 pass: process.env.EMAIL_PASS
//             }
//         });

//         // ส่งอีเมลแยกตามผู้รับ
//         const emailPromises = emailResults.map(user => {
//             const emailText = `
// สวัสดีค่ะ คุณ ${user.username}

// ท่านได้รับเอกสารใหม่จากระบบ CPE e-Doc
// หัวเรื่อง: ${title}
// ชั้นความเร็ว: ${fast_level}

// กรุณาเข้าสู่ระบบเพื่อตรวจสอบและดำเนินการตามขั้นตอนที่เกี่ยวข้อง
// หากท่านมีข้อสงสัยหรือต้องการสอบถามเพิ่มเติม กรุณาติดต่อผู้ดูแลระบบ

// ตรวจสอบเอกสาร: http://localhost:5173/

// ขอแสดงความนับถือ  
// ระบบสารบรรณอิเล็กทรอนิกส์
//             `;

//             return transporter.sendMail({
//                 from: `"Document System" <${process.env.EMAIL_USER}>`,
//                 to: user.email,
//                 subject: "เอกสารใหม่ที่ส่งถึงคุณ ",
//                 text: emailText
//             });
//         });

//         await Promise.all(emailPromises);

        res.status(201).json({
            message: "Document sent and email notifications sent successfully",
            sent_ids: insertedIds
        });

    } catch (error) {
        console.error("Error inserting sent_document:", error);
        res.status(500).json({ message: "Server error", error });
    }
};






//ดึงข้อมูลเอกสารที่ถูกส่งออกไปแล้ว
// ดึงข้อมูลเอกสารที่ถูกส่งออกไปแล้ว (แสดงเฉพาะเอกสารละ 1 แถว)
exports.getAllSentDocument = async (req, res) => {
    try {
        const [results] = await db.execute(`
           WITH ranked AS (
  SELECT 
    drn.receive_id,
    d.path_pdf,
    drn.running_number,
    sd.sent_at,
    rd.title,
    rd.to_whom,
    rd.from_whom,
    ROW_NUMBER() OVER (PARTITION BY drn.receive_id ORDER BY sd.sent_at DESC) AS rn
  FROM document_running_numbers drn
  JOIN receive_document rd ON drn.receive_id = rd.receive_id
  JOIN sent_document sd ON drn.receive_id = sd.receive_id
  JOIN document d ON drn.document_id = d.document_id
  WHERE drn.status = 'sent'
)
SELECT 
  receive_id,
  path_pdf,
  running_number,
  sent_at,
  title,
  to_whom,
  from_whom
FROM ranked
WHERE rn = 1
ORDER BY sent_at DESC;

        `);

        if (!results || results.length === 0) {
            return res.status(404).json({ message: 'ไม่พบเอกสารที่ส่งออกแล้ว' });
        }

        const formattedResults = results.map(item => {
            const date = new Date(item.sent_at);
            const formattedDate = `${date.getDate().toString().padStart(2, '0')}/${(date.getMonth() + 1).toString().padStart(2, '0')}/${(date.getFullYear() + 543)}`;

            return {
                receive_id: item.receive_id,
                path_pdf: item.path_pdf ? `http://localhost:5000/uploads/${item.path_pdf}` : null,
                running_number: item.running_number,
                sent_at: formattedDate,
                title: item.title,
                to_whom: item.to_whom,
                from_whom: item.from_whom
            };
        });

        res.status(200).json(formattedResults);

    } catch (err) {
        console.error("❌ เกิดข้อผิดพลาด:", err);
        res.status(500).json({ message: "เกิดข้อผิดพลาด", error: err });
    }
};



//ดึงข้อมูลตาม id -ข้อมูลการส่งเอกสาร
exports.getSentDocumentByReceiveId = async (req, res) => {
    try {
        const receiveId = req.params.id;


         // แปลงวันที่และเวลาเป็น "dd/mm/พ.ศ. hh:mm:ss"
        const formatThaiDateWithTime = (dateInput) => {
            const date = new Date(dateInput);
            if (isNaN(date)) return null;
            const day = date.getDate().toString().padStart(2, "0");
            const month = (date.getMonth() + 1).toString().padStart(2, "0");
            const year = (date.getFullYear() + 543).toString();
            const hours = date.getHours().toString().padStart(2, "0");
            const minutes = date.getMinutes().toString().padStart(2, "0");
            const seconds = date.getSeconds().toString().padStart(2, "0");
            return `${day}/${month}/${year} ${hours}:${minutes}:${seconds}`;
        };

        // แปลงวันที่เป็น "dd/mm/พ.ศ."
        const formatThaiDate = (dateInput) => {
            const date = new Date(dateInput);
            if (isNaN(date)) return null;
            const day = date.getDate().toString().padStart(2, "0");
            const month = (date.getMonth() + 1).toString().padStart(2, "0");
            const year = (date.getFullYear() + 543).toString();

            return `${day}/${month}/${year}`;
        };
        



        // 1. ดึงข้อมูลเอกสาร + ผู้ส่ง (จาก document_running_numbers)
        const [mainResults] = await db.execute(`
            SELECT
                rd.*, -- ดึงข้อมูลทั้งหมดจากตาราง receive_document
                d.path_pdf,
                drn.running_number,
                drn.user_id AS sender_user_id,
                u.username AS sender_username,
                u.faction_position AS sender_faction_position
            FROM document_running_numbers drn
            JOIN receive_document rd ON drn.receive_id = rd.receive_id
            JOIN document d ON drn.document_id = d.document_id
            JOIN users u ON drn.user_id = u.user_id
            WHERE drn.status = 'sent' AND rd.receive_id = ?
            LIMIT 1
        `, [receiveId]);

        if (!mainResults || mainResults.length === 0) {
            return res.status(404).json({ message: 'ไม่พบเอกสารที่ส่งด้วย receive_id นี้' });
        }

        const doc = mainResults[0];

        // 2. ดึงผู้รับทั้งหมด
        const [receivers] = await db.execute(`
            SELECT
                sd.sent_at,
                sd.format_send,
                u.user_id,
                u.username,
                u.faction_position
            FROM sent_document sd
            JOIN users u ON sd.user_id = u.user_id
            WHERE sd.receive_id = ?
        `, [receiveId]);

        // ดึงค่า sent_at และ format_send จากรายการแรก
        const firstReceiver = receivers[0];

        // ฟอร์แมตผู้รับ
        const formattedReceivers = receivers.map(r => ({
            user_id: r.user_id,
            username: r.username,
            faction_position: r.faction_position
        }));

        // แยกวันที่และเวลาออกจาก receive_date
        const fullReceiveDate = formatThaiDateWithTime(doc.receive_date);
        const [receive_date_day, receive_date_time] = fullReceiveDate.split(" ");


        // 3. ตอบกลับ
        res.status(200).json({
            receive_id: doc.receive_id,
            document_id: doc.document_id,
            date_in: formatThaiDate(doc.date_in),
            signed: doc.signed,
            title: doc.title,
            document_type: doc.document_type,
            fast_level: doc.fast_level,
            confidentiality_level: doc.confidentiality_level,
            document_date: formatThaiDate(doc.document_date),
            document_no: doc.document_no,
            to_whom: doc.to_whom,
            from_whom: doc.from_whom,
            process_time: doc.process_time,
            document_note: doc.document_note,
            receive_date: formatThaiDateWithTime(doc.receive_date),
            receive_date_day: receive_date_day,         // แยกเฉพาะวันที่
            receive_date_time: receive_date_time,       // แยกเฉพาะเวลา
            category: doc.category,
            pdf_url: doc.path_pdf ? `http://localhost:5000/uploads/${doc.path_pdf}` : null,
            running_number: doc.running_number,
            sender: {
                user_id: doc.sender_user_id,
                username: doc.sender_username,
                faction_position: doc.sender_faction_position
            },
            // ดึง sent_at และ format_send ออกมาข้างนอก
            sent_at: formatThaiDate(firstReceiver.sent_at),
            format_send: firstReceiver.format_send,
            receivers: formattedReceivers
        });

    } catch (err) {
        console.error("❌ เกิดข้อผิดพลาด:", err);
        res.status(500).json({ message: "เกิดข้อผิดพลาด", error: err });
    }
};
