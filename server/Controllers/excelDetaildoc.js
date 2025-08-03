// const xlsx = require("xlsx");
// const db = require("../db");
// const moment = require("moment");
// const schedule = require("node-schedule");

// // ฟังก์ชันนำข้อมูลจาก Excel ไปยัง MySQL
// const importExcelToMySQLdetail = async (startTime, endTime) => {
//     try {
//         const path = require("path");
//         const filePath = path.join(__dirname, "../upload/example.xlsx");

//         const workbook = xlsx.readFile(filePath);
//         const sheetName = workbook.SheetNames[0];
//         const sheetData = xlsx.utils.sheet_to_json(workbook.Sheets[sheetName]);

//         console.log("📌 กำลังดึงข้อมูลจาก Excel...");

//         // กรองข้อมูล
//         const filteredData = sheetData.filter(row => {
//             let scanTime = moment(row["เวลา(ที่แสกนเข้า)"], ["h:mm:ss A", "HH:mm", "HH:mm น."], true);

//             if (!scanTime.isValid()) {
//                 console.warn("❌ เวลาไม่ถูกต้อง:", row["เวลา(ที่แสกนเข้า)"]);
//                 return false; // ข้าม row นี้
//             }

//             console.log(`⏰ เวลาที่อ่านได้: ${scanTime.format("HH:mm")}`);
//             return scanTime.isBetween(moment(startTime, "HH:mm"), moment(endTime, "HH:mm"), null, "[]");
//         });

//         console.log("✅ ข้อมูลที่กรองแล้ว:", filteredData);

//         for (const row of filteredData) {
//             try {
//                 // ตรวจสอบว่ามีข้อมูลใน document ไหม
//                 const [rows] = await db.execute(
//                     "SELECT document_id FROM document WHERE title = ? AND document_date = ?",
//                     [
//                         row.เรื่อง?.trim() || "ไม่มีชื่อเรื่อง",
//                         moment(row["วันที่(ในเอกสาร)"], ["DD/MM/YYYY", "YYYY-MM-DD"], true).isValid()
//                             ? moment(row["วันที่(ในเอกสาร)"], ["DD/MM/YYYY", "YYYY-MM-DD"]).format("YYYY-MM-DD")
//                             : null
//                     ]
//                 );

//                 console.log("🔍 Checking document:", row.เรื่อง, row["วันที่(ในเอกสาร)"]);
//                 console.log("📌 Query Result:", rows);

//                 if (rows.length === 0) {  // ✅ แก้จาก `row.length === 0`
//                     console.warn(`⚠️ ไม่พบข้อมูลใน document สำหรับ: ${row.เรื่อง}`);
//                     continue;
//                 }
//                 const documentId = rows[0].document_id; // ✅ ใช้ `document_id` ตามโครงสร้างตาราง


//                 // เช็คว่ามีข้อมูลอยู่ใน documentdetails หรือยัง
//                 const [existing] = await db.execute(
//                     "SELECT COUNT(*) AS count FROM documentdetails WHERE document_id = ? AND document_no = ?",
//                     [
//                         documentId,
//                         row.ที่?.trim() || "ไม่มีเลขที่เอกสาร"
//                     ]
//                 );
//                 if (existing[0].count > 0) {
//                     console.log(`⚠️ มีข้อมูลนี้อยู่แล้วใน documentdetails: ${row.ที่}`);
//                     continue; // ข้ามการบันทึกข้อมูลซ้ำ  
//                 }
//                 // ✅ บันทึกข้อมูลเฉพาะที่ยังไม่มี
//                 await db.execute(
//                     "INSERT INTO documentdetails(document_id, document_no, to_whom, from_whom, fast_level, signed_by) VALUES (?, ?, ?, ?, ?, ?)",
//                     [
//                         documentId, // document_id (FK จากตาราง document)
//                         row.ที่?.trim() ?? "ไม่มีเลขที่เอกสาร", // document_no
//                         row.เรียน?.trim() ?? "ไม่มีเรียน",
//                         row.จาก?.trim() ?? "ไม่มีจาก",
//                         row.ระดับชั้นความเร็ว?.trim() ?? "ไม่มีระดับชั้นความเร็ว",
//                         row["ลงนาม/สั่งการ"]?.trim() ?? "ไม่มีลงนาม"
//                     ].map(val => val ?? null) // ✅ ป้องกัน `undefined`
//                 );

//                 console.log("✅ เพิ่มรายละเอียดเอกสารสำเร็จ");

//             } catch (err) {
//                 console.error("❌ เกิดข้อผิดพลาดในการบันทึกข้อมูล:", err.message);
//             }
//         }

//     } catch (err) {
//         console.error("❌ เกิดข้อผิดพลาดในการประมวลผลไฟล์ Excel:", err.message);
//     }
// };


// module.exports = { importExcelToMySQLdetail };


const xlsx = require("xlsx");
const db = require("../db");
const moment = require("moment");
const schedule = require("node-schedule");
const path = require("path");

// ✅ ฟังก์ชันแปลงวันที่ไทยเป็น ISO (เช่น 30 พฤษภาคม 2568 → 2025-05-30)
const convertThaiDateToISO = (thaiDateStr) => {
    const thaiMonths = {
        "มกราคม": "01",
        "กุมภาพันธ์": "02",
        "มีนาคม": "03",
        "เมษายน": "04",
        "พฤษภาคม": "05",
        "มิถุนายน": "06",
        "กรกฎาคม": "07",
        "สิงหาคม": "08",
        "กันยายน": "09",
        "ตุลาคม": "10",
        "พฤศจิกายน": "11",
        "ธันวาคม": "12"
    };

    const regex = /(\d{1,2})\s([^\s]+)\s(\d{4})/;
    const match = thaiDateStr.match(regex);

    if (match) {
        const [, day, thaiMonth, buddhistYear] = match;
        const month = thaiMonths[thaiMonth];
        const year = parseInt(buddhistYear) - 543;

        if (month && year) {
            return `${year}-${month}-${day.padStart(2, '0')}`;
        }
    }

    return null;
};

// ฟังก์ชันนำข้อมูลจาก Excel ไปยัง MySQL
const importExcelToMySQLdetail = async (startTime, endTime) => {
    try {
        const filePath = path.join(__dirname, "../upload/example.xlsx");

        const workbook = xlsx.readFile(filePath);
        const sheetName = workbook.SheetNames[0];
        const sheetData = xlsx.utils.sheet_to_json(workbook.Sheets[sheetName]);

        console.log("📌 กำลังดึงข้อมูลจาก Excel...");

        // กรองข้อมูล
        const filteredData = sheetData.filter(row => {
            let scanTime = moment(row["เวลา(ที่แสกนเข้า)"], ["h:mm:ss A", "HH:mm", "HH:mm น."], true);

            if (!scanTime.isValid()) {
                console.warn("❌ เวลาไม่ถูกต้อง:", row["เวลา(ที่แสกนเข้า)"]);
                return false;
            }

            console.log(`⏰ เวลาที่อ่านได้: ${scanTime.format("HH:mm")}`);
            return scanTime.isBetween(moment(startTime, "HH:mm"), moment(endTime, "HH:mm"), null, "[]");
        });

        console.log("✅ ข้อมูลที่กรองแล้ว:", filteredData);

        for (const row of filteredData) {
            try {
                const rawDate = row["วันที่(ในเอกสาร)"];
                const documentDate = moment(rawDate, ["DD/MM/YYYY", "YYYY-MM-DD"], true).isValid()
                    ? moment(rawDate, ["DD/MM/YYYY", "YYYY-MM-DD"]).format("YYYY-MM-DD")
                    : convertThaiDateToISO(rawDate);

                // ตรวจสอบว่ามีข้อมูลใน document ไหม
                const [rows] = await db.execute(
                    "SELECT document_id FROM document WHERE title = ? AND document_date = ?",
                    [
                        row.เรื่อง?.trim() || "ไม่มีชื่อเรื่อง",
                        documentDate
                    ]
                );

                console.log("🔍 Checking document:", row.เรื่อง, documentDate);
                console.log("📌 Query Result:", rows);

                if (rows.length === 0) {
                    console.warn(`⚠️ ไม่พบข้อมูลใน document สำหรับ: ${row.เรื่อง}`);
                    continue;
                }

                const documentId = rows[0].document_id;

                // เช็คว่ามีข้อมูลอยู่ใน documentdetails หรือยัง
                const [existing] = await db.execute(
                    "SELECT COUNT(*) AS count FROM documentdetails WHERE document_id = ? AND document_no = ?",
                    [
                        documentId,
                        row.ที่?.trim() || "ไม่มีเลขที่เอกสาร"
                    ]
                );

                if (existing[0].count > 0) {
                    console.log(`⚠️ มีข้อมูลนี้อยู่แล้วใน documentdetails: ${row.ที่}`);
                    continue;
                }

                // บันทึกข้อมูลใหม่
                await db.execute(
                    "INSERT INTO documentdetails(document_id, document_no, to_whom, from_whom, fast_level, signed_by) VALUES (?, ?, ?, ?, ?, ?)",
                    [
                        documentId,
                        row.ที่?.trim() ?? "ไม่มีเลขที่เอกสาร",
                        row.เรียน?.trim() ?? "ไม่มีเรียน",
                        row.จาก?.trim() ?? "ไม่มีจาก",
                        row.ระดับชั้นความเร็ว?.trim() ?? "ไม่มีระดับชั้นความเร็ว",
                        row["ลงนาม/สั่งการ"]?.trim() ?? "ไม่มีลงนาม"
                    ].map(val => val ?? null)
                );

                console.log("✅ เพิ่มรายละเอียดเอกสารสำเร็จ");

            } catch (err) {
                console.error("❌ เกิดข้อผิดพลาดในการบันทึกข้อมูล:", err.message);
            }
        }

    } catch (err) {
        console.error("❌ เกิดข้อผิดพลาดในการประมวลผลไฟล์ Excel:", err.message);
    }
};

module.exports = { importExcelToMySQLdetail };
