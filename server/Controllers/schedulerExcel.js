const schedule = require("node-schedule");
const { importExcelToMySQL } = require("./excelDocument"); // ฟังก์ชันสำหรับ table document
const { importExcelToMySQLdetail } = require("./excelDetaildoc"); // ฟังก์ชันสำหรับ table documentdetails

// ตั้งค่าช่วงเวลาสำหรับการรันงาน
const scheduleTimes = [
    { start: "08:00", end: "11:00" },
    { start: "11:01", end: "15:00" },
    { start: "15:01", end: "18:00" },
];

let index = 0; // ใช้สำหรับวนลูปเลือกช่วงเวลาจาก scheduleTimes
let isRunning = false; // ใช้เป็นตัวล็อกเพื่อป้องกันไม่ให้รันงานซ้ำซ้อน

// ตั้งเวลาให้ทำงานทุก 5 นาที
schedule.scheduleJob("*/5 * * * *", async () => {
    if (isRunning) {
        console.log("⚠️ งานยังทำงานอยู่ ข้ามรอบนี้...");
        return;        
    }

    isRunning = true;
    const timeSlot = scheduleTimes[index];

    console.log(`⏳ กำลังนำเข้าข้อมูลช่วงเวลา ${timeSlot.start} - ${timeSlot.end}`);

    try {
        // 1️⃣ นำเข้าข้อมูลลง document ก่อน
        await importExcelToMySQL(timeSlot.start, timeSlot.end);
        console.log("✅ นำเข้าข้อมูลลง document สำเร็จ");

        // 2️⃣ นำเข้าข้อมูลลง documentdetails หลังจาก document เสร็จ
        await importExcelToMySQLdetail(timeSlot.start, timeSlot.end);
        console.log("✅ นำเข้าข้อมูลลง documentdetails สำเร็จ");

    } catch (err) {
        console.error("❌ เกิดข้อผิดพลาด:", err.message);
    }

    index = (index + 1) % scheduleTimes.length;
    isRunning = false;
});

console.log("✅ ตั้งเวลานำเข้าข้อมูลสำเร็จ! โปรแกรมกำลังทำงาน...");

// 🛠 ทดสอบการนำเข้าข้อมูลโดยตรง (รันโค้ดนี้เพื่อตรวจสอบว่าโค้ดทำงานจริงหรือไม่)
(async () => {
    try {
        console.log("⏳ ทดสอบนำเข้าข้อมูล 08:00 - 11:00");
        await importExcelToMySQL("08:00", "11:00");
        console.log("✅ ทดสอบนำเข้าข้อมูลลง document สำเร็จ");

        await importExcelToMySQLdetail("08:00", "11:00");
        console.log("✅ ทดสอบนำเข้าข้อมูลลง documentdetails สำเร็จ");

    } catch (err) {
        console.error("❌ ทดสอบเกิดข้อผิดพลาด:", err.message);
    }
})();
