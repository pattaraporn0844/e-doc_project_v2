// const xlsx = require("xlsx");
// const db = require("../db"); // ดึงการเชื่อมต่อ MySQL
// const moment = require("moment");
// const schedule = require("node-schedule");

// // ฟังก์ชันนำข้อมูลจาก Excel ไปยัง MySQL
// const importExcelToMySQL = async (startTime, endTime) => {
//     try {
//         const path = require("path");
//         const filePath = path.join(__dirname, "../upload/example.xlsx");

//         const workbook = xlsx.readFile(filePath);
//         const sheetName = workbook.SheetNames[0]; // ใช้ชีตแรก
//         const sheetData = xlsx.utils.sheet_to_json(workbook.Sheets[sheetName]);

//         console.log("📌 กำลังดึงข้อมูลจาก Excel...");

//         // กรองข้อมูลที่อยู่ในช่วงเวลา startTime - endTime
//         const filteredData = sheetData.filter(row => {
//             let scanTime = moment(row["เวลา(ที่แสกนเข้า)"], ["h:mm:ss A", "HH:mm", "HH:mm น."], true);

//             if (!scanTime.isValid()) {
//                 console.warn("❌ เวลาไม่ถูกต้อง:", row["เวลา(ที่แสกนเข้า)"]);
//                 return false; // ข้าม row นี้
//             }

//             console.log(`⏰ เวลาที่อ่านได้: ${scanTime.format("HH:mm")}`);

//             return scanTime.isBetween(moment(startTime, "HH:mm"), moment(endTime, "HH:mm"), null, "[]");
//         });

//         // เตรียมข้อมูลสำหรับเพิ่มลง MySQL
//         const valuesTableDocument = filteredData.map((row) => [
//             row.เรื่อง?.trim() || "ไม่มีชื่อเรื่อง", // แมปกับ title
//             row.เนื้อหา?.trim() || "ไม่มีเนื้อหา", // แมปกับ content
//             moment(row["วันที่(ในเอกสาร)"], ["DD/MM/YYYY", "YYYY-MM-DD"], true).isValid()
//                 ? moment(row["วันที่(ในเอกสาร)"], ["DD/MM/YYYY", "YYYY-MM-DD"]).format("YYYY-MM-DD")
//                 : null,
//             row.PDF?.trim() || null //อ่านจากคอลัม PDF
//         ]);

//         console.log("📌 ข้อมูลสำหรับเพิ่มลงฐานข้อมูล:", valuesTableDocument);

//         if (valuesTableDocument.length > 0) {
//             for (const value of valuesTableDocument) {
//                 const [title, content, document_date, path_pdf] = value;
//                 try {
//                     // ตรวจสอบว่ามีข้อมูลอยู่แล้วหรือไม่
//                     const [rows] = await db.execute(
//                         "SELECT * FROM document WHERE title = ? AND document_date = ?",
//                         [title, document_date]
//                     );

//                     if (rows.length === 0) {
//                         // ถ้าไม่มี ให้เพิ่มข้อมูลใหม่
//                         await db.execute(
//                             "INSERT INTO document(title, content, document_date, path_pdf) VALUES (?, ?, ?, ?)",
//                             [title, content, document_date, path_pdf]
//                         );
//                         console.log(`✅ เพิ่มข้อมูลสำเร็จ: ${title} (${document_date})`);
//                     } else {
//                         console.log(`⚠️ ข้อมูลซ้ำ: ${title} (${document_date}) ไม่ได้ถูกเพิ่ม`);
//                     }
//                 } catch (err) {
//                     console.error("❌ เกิดข้อผิดพลาดในการบันทึกข้อมูล:", err.message);
//                 }
//             }
//         } else {
//             console.log(`⏳ ไม่มีข้อมูลที่ตรงกับช่วงเวลา ${startTime} - ${endTime}`);
//         }
//     } catch (err) {
//         console.error("❌ เกิดข้อผิดพลาดในการประมวลผลไฟล์ Excel:", err.message);
//     }
// };


// module.exports = { importExcelToMySQL };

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
        const [ , day, thaiMonth, buddhistYear ] = match;
        const month = thaiMonths[thaiMonth];
        const year = parseInt(buddhistYear) - 543;

        if (month && year) {
            return `${year}-${month}-${day.padStart(2, '0')}`;
        }
    }

    return null;
};

const importExcelToMySQL = async (startTime, endTime) => {
    try {
        const filePath = path.join(__dirname, "../upload/example.xlsx");
        const workbook = xlsx.readFile(filePath);
        const sheetName = workbook.SheetNames[0];
        const sheetData = xlsx.utils.sheet_to_json(workbook.Sheets[sheetName]);

        console.log("📌 กำลังดึงข้อมูลจาก Excel...");

        const filteredData = sheetData.filter(row => {
            let scanTime = moment(row["เวลา(ที่แสกนเข้า)"], ["h:mm:ss A", "HH:mm", "HH:mm น.", "H:mm", "H:mm:ss"], true);
            if (!scanTime.isValid()) {
                console.warn("❌ เวลาไม่ถูกต้อง:", row["เวลา(ที่แสกนเข้า)"]);
                return false;
            }

            return scanTime.isBetween(moment(startTime, "HH:mm"), moment(endTime, "HH:mm"), null, "[]");
        });

        const valuesTableDocument = filteredData.map((row) => {
            const rawDate = row["วันที่(ในเอกสาร)"];
            const documentDate = moment(rawDate, ["DD/MM/YYYY", "YYYY-MM-DD"], true).isValid()
                ? moment(rawDate, ["DD/MM/YYYY", "YYYY-MM-DD"]).format("YYYY-MM-DD")
                : convertThaiDateToISO(rawDate);

            return [
                row.เรื่อง?.trim() || "ไม่มีชื่อเรื่อง",
                row.เนื้อหา?.trim() || "ไม่มีเนื้อหา",
                documentDate,
                typeof row.PDF === "string" ? row.PDF.trim() : null
            ];
        });

        console.log("📌 ข้อมูลสำหรับเพิ่มลงฐานข้อมูล:", valuesTableDocument);

        if (valuesTableDocument.length > 0) {
            for (const value of valuesTableDocument) {
                const [title, content, document_date, path_pdf] = value;
                try {
                    const [rows] = await db.execute(
                        "SELECT * FROM document WHERE title = ? AND document_date = ?",
                        [title, document_date]
                    );

                    if (rows.length === 0) {
                        await db.execute(
                            "INSERT INTO document(title, content, document_date, path_pdf) VALUES (?, ?, ?, ?)",
                            [title, content, document_date, path_pdf]
                        );
                        console.log(`✅ เพิ่มข้อมูลสำเร็จ: ${title} (${document_date})`);
                    } else {
                        console.log(`⚠️ ข้อมูลซ้ำ: ${title} (${document_date}) ไม่ได้ถูกเพิ่ม`);
                    }
                } catch (err) {
                    console.error("❌ เกิดข้อผิดพลาดในการบันทึกข้อมูล:", err.message);
                }
            }
        } else {
            console.log(`⏳ ไม่มีข้อมูลที่ตรงกับช่วงเวลา ${startTime} - ${endTime}`);
        }
    } catch (err) {
        console.error("❌ เกิดข้อผิดพลาดในการประมวลผลไฟล์ Excel:", err.message);
    }
};

module.exports = { importExcelToMySQL };

