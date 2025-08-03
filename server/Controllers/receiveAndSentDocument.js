const db = require('../db')//เชื่อมฐานข้อมูล

//รับเอกสารแล้วส่งออกพร้อมกัน
exports.receiveAndSendDocument = async (req, res) => {
    const connection = await db.getConnection();  // ใช้ connection จาก pool

    try{
        const {
            document_id, date_in, signed, title, document_type,
            fast_level, confidentiality_level, document_date,
            document_no, to_whom, from_whom,
            startedOn, finishedOn, document_note, category,
            number_id,  // = number_id จาก frontend
            user_id,  // = array ของ user_id ที่จะส่งออก
            format_send
            
        } = req.body;

        //ตรวจสอบข้อมูลที่จำเป็น
        if (!document_id || !number_id || !Array.isArray(user_id) || user_id.length === 0 || !format_send) {
            return res.status(400).json({ message: "ส่งข้อมูลไม่ครบถ้วน หรือ user_id ไม่ถูกต้อง"});
        }

        const process_time = startedOn && finishedOn
            ?  `${startedOn} ถึง ${finishedOn}`
            : 'ไม่ระบุ';

        //เริ่ม Transaction
        await connection.beginTransaction();

        //ตรวจสอบจองเลขก่อน
        const [docRunRows] = await connection.execute(
            `SELECT * FROM document_running_numbers
             WHERE number_id = ? AND document_id = ? AND status = 'pending'`,
             [number_id, document_id]
        );

        if (docRunRows.length === 0 ) {
            await connection.rollback();
            return res.status(400).json({ message: 'ไม่พบข้อมูลที่จองไว้ หรือข้อมูลไม่ตรงกัน'});
        }

        //1. บันทึกเอกสารลง receive_document
        const [insertResult] = await connection.execute(
             `INSERT INTO receive_document (
                document_id, date_in, signed, title, document_type,
                fast_level, confidentiality_level, document_date, document_no,
                to_whom, from_whom, process_time, document_note, category
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
             [
                 document_id || null,
                date_in || null,
                signed || null,
                title || null,
                document_type || null,
                fast_level || null,
                confidentiality_level || null,
                document_date || null,
                document_no || null,
                to_whom || null,
                from_whom || null,
                process_time || null,
                document_note || null,
                category || null
             ]

        );

        const receive_id = insertResult.insertId;

        //2. อัปเดต document_running_numbers → sent และเพิ่ม receive_id
        const [updateResult] = await connection.execute(
            `UPDATE document_running_numbers
             SET status = 'sent', receive_id = ?
             WHERE number_id = ?`,
             [receive_id, number_id]
        );

        if (updateResult.affectedRows === 0){
            return res.status(400).json({ message: 'ไม่พบ number_id ที่ต้องการ update' });
        }

        //3.บันทึกส่งออกเอกสารให้ user หลายคน
        const insertPromises = user_id.map(uid => {
            return connection.execute(
                `INSERT INTO sent_document (receive_id, user_id, format_send)
                 VALUES (?, ?, ?)`,
                [receive_id, uid, format_send]
            );
        });

        const results = await Promise.all(insertPromises);
        const sent_ids = results.map(r => r[0].insertId);

        await connection.commit();

        res.status(201).json({
            message: "บันทึกรับเอกสารและส่งออกเรียบร้อย",
            receive_id,
            sent_ids
        });


    }catch (err){
        await connection.rollback();
        console.error("Error in receiveAndSendDocument:", err);
        res.status(500).json({ message:  "เกิดข้อผิดพลาด", error: err });
    }finally {
        connection.release();
    }
}