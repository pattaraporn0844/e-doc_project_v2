const db = require('../db')//เชื่อมฐานข้อมูล

//รับเอกสารและบันทึกข้อมูล
exports.saveReceivedDocument = async (req, res) => {
    const connection = await db.getConnection(); //ใช้ connection จาก pool

    try {
        const { document_id, date_in, signed, title, document_type,
            fast_level, confidentiality_level, document_date,
            document_no, to_whom, from_whom,
            startedOn, finishedOn,
            document_note, category,
            number_id, /// = number_id จาก frontend
        } = req.body;

        const process_time = startedOn && finishedOn
            ? `${startedOn} ถึง ${finishedOn}`
            : 'ไม่ระบุ';

        //เริ่ม Transaction
        await connection.beginTransaction();

        //🔍 ตรวจสอบข้อมูลจองเลขเอกสาร
        const [docRunRows] = await connection.execute(
            `SELECT * FROM document_running_numbers
             WHERE number_id = ? AND document_id = ? AND status = 'pending'`,
            [number_id, document_id]

        );
        if (docRunRows.length === 0) {
            await connection.rollback(); // ยกเลิกถ้าไม่พบ
            return res.status(400).json({
                message: 'ไม่พบข้อมูลที่จองไว้ หรือข้อมูลไม่ตรงกัน'

            });
        }

        // 1.Insert ลง receive_document บันทึกข้อมูลเอกสารรับเข้า
        const [insertResult] = await db.execute(
            `INSERT INTO receive_document (
            document_id, date_in, signed, title, document_type,
            fast_level, confidentiality_level, document_date, document_no,
            to_whom, from_whom, process_time, document_note,category
            )VALUES(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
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

        //2. อัปเดต document_running_numbers ให้เป็น confirmed และผูกกับ receive_id
        await db.execute(
            `UPDATE document_running_numbers
            SET status = 'confirmed' , receive_id = ?
            WHERE number_id = ?`,
            [receive_id, number_id]
        );

        await connection.commit();

        res.status(200).json({ message: 'บันทึกเรียบร้อย', receive_id });

    } catch (err) {
        // ❌ หากเกิด error ระหว่างทาง
        await connection.rollback();
        console.error('Error saving received document:', err);
        res.status(500).json({ message: 'เกิดข้อผิดพลาด', error: err });

    } finally {
        connection.release(); // คืนค่า connection ให้ pool
    }

};

// ดึงข้อมูลที่รับเอกสารและบันทึก
exports.getReceiveDocument = async (req, res) => {
    try {
        const [results] = await db.execute(`
            SELECT 
                rd.*, 
                drn.*, 
                d.*, 
                u.faction_position, -- ✅ ดึงเฉพาะ column นี้จาก users
                u.username            -- ✅ ดึง username ด้วย
            FROM receive_document rd
            JOIN document_running_numbers drn ON rd.receive_id = drn.receive_id
            JOIN document d ON rd.document_id = d.document_id
            JOIN users u ON drn.user_id = u.user_id
            WHERE drn.status = 'confirmed' 
            ORDER BY rd.receive_id DESC
        `);
        

        //rd, drn คือชื่อย่อแต่ละตาราง 
        //จะเชื่อมกันก็ต่อเมื่อ receive_id ในทั้งสองตาราง ตรงกัน
        //รียงลำดับข้อมูล โดยใช้ receive_id จาก receive_document DESC (Descending) หมายถึง เรียงจากมาก → น้อย (ล่าสุดอยู่บนสุด)

        // console.log('🟩 ข้อมูลที่ได้จาก DB:', results); // ลอง log ดู

        if (!results || results.length === 0) {
            return res.status(404).json({ message: 'ไม่พบเอกสาร' });
        }


       function formatThaiDate(dateString) {
    const date = new Date(dateString);
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = (date.getFullYear() + 543).toString();
    return `${day}/${month}/${year}`;
}

function formatTime(dateString) {
    const date = new Date(dateString);
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    return `${hours}:${minutes}`;
}

const formattedResults = results.map((item) => {
    return {
        ...item,
        receive_date: formatThaiDate(item.receive_date),
        date_in: formatThaiDate(item.date_in),
        document_date: formatThaiDate(item.document_date),
        reserve_date: formatThaiDate(item.reserve_date),
        reserve_time: formatTime(item.reserve_date),
        pdf_url: item.path_pdf ? `http://localhost:5000/uploads/${item.path_pdf}` : null,
    };
});

       

        res.status(200).json(formattedResults);

    } catch (err) {
        console.error('❌ เกิดข้อผิดพลาด:', err);
        res.status(500).json({ message: 'เกิดข้อผิดพลาด', error: err });
    }
};