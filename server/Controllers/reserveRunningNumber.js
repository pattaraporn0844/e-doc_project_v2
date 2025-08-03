const db = require("../db")
const dayjs = require("dayjs")

//ฟังก์ชันแปลงปี ค.ศ. เป็น พ.ศ.
const getCurrentThaiYear = () => dayjs().year() + 543;

exports.reserveRunningNumber = async (req, res) =>{
    const { user_id , document_id } = req.body; //✅ รับทั้ง user_id และ document_id จาก frontend
    const year = getCurrentThaiYear();
    const connection =await db.getConnection(); // ใช้ connection แบบ transaction ได้

    try{
        await connection.beginTransaction(); //🔐 เริ่ม transaction เพื่อป้องกัน race condition

        //✅ 1. ตรวจสอบว่ามีเลขรันสำหรับ document_id นี้หรือยัง
        const [existingRows] = await connection.execute(`
            SELECT running_number, number_id
            FROM document_running_numbers
            WHERE document_id = ?
            LIMIT 1`, [document_id]);

            if (existingRows.length > 0) {
                //มีเลขรันแล้ว → คืนเลขเดิม
                const existing = existingRows[0];
                await connection.commit();
                return res.status(200).json({
                    running_number: existing.running_number,
                    number_id: existing.number_id,
                    message: "เลขรันนี้ถูกจองไว้แล้ว",
                });
            }

        // ✅ 2.ดึงเลขรันล่าสุดของปีนี้ (เรียงจากมากไปน้อย)
        const [rows] = await connection.execute(`
            SELECT running_number FROM document_running_numbers
            WHERE running_number LIKE ? 
            ORDER BY number_id DESC
            LIMIT 1
            `,[`%/${year}`]);// เช่น จะดึงเลข 004/2568 ถ้าเป็นปี 2568
        
        // 🧮 ตรวจสอบเลขล่าสุด และเตรียมเลขถัดไป
        let lastNumber = 0;
        if (rows.length > 0){
            const lastRun = rows[0].running_number;
            lastNumber = parseInt(lastRun.split('/')[0], 10);  //ดึงแค่ตัวเลขด้านหน้า เช่น 004 → 4
        }
        const nextNumber = (lastNumber + 1).toString().padStart(3, "0"); //เติม 0 ให้ครบ 3 หลัก เช่น 5 → 005
        const newRunningNumber = `${nextNumber}/${year}`; //สร้างเลขรันใหม่ เช่น 005/2568

        // ✅ 3. บันทึกเลขรันลง DB พร้อม document_id และ user_id และตั้ง status = 'pending'
        const [insertResult] = await connection.execute(`
            INSERT INTO document_running_numbers (user_id, document_id ,running_number, status)
            VALUES (?, ?, ?, 'pending')
            `,[user_id, document_id, newRunningNumber]);

            await connection.commit(); // บันทึก transaction

            //ส่งข้อมูลกลับไปที่ client
            res.status(201).json({
                running_number: newRunningNumber, //จองเลขรัน
                number_id: insertResult.insertId, // id ที่ insert ในตาราง
                message: "จองเลขรันเรียบร้อย",
            });


    }catch(err){
        await connection.rollback(); //❌ ถ้ามี error ย้อนข้อมูลกลับ
        console.error(err);
        res.status(500).json({ error: 'ไม่สามารถจองเลขรันได้'});
    }finally{
        connection.release(); //ปล่อย connection กลับ
    }


}