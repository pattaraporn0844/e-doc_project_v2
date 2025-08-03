// server/Controllers/analyzeController.js

const { analyzeDocument, analyzeType } = require('../utils/gemini'); // เรียกจาก utils ที่คุณสร้าง

exports.analyzeSubject = async (req, res) => {

  const { title, groups } = req.body;
  console.log("✅ analyzeSubject ถูกเรียกแล้ว!");
  console.log("✅ analyzeSubject เรียกวิเคราะห์ผู้รับ + รูปแบบ");

  try {
    //const { title, groups } = req.body; // รับ groups มาด้วย
    const aiResponse = await analyzeDocument(title, groups);
    res.json({ result: aiResponse });
  } catch (error) {
    console.error(error);
    console.error("เกิดข้อผิดพลาดในเซิร์ฟเวอร์:", error);
    console.error("❌ AI analyze error:", error.message);
    console.error("📦 Full response:", error.response?.data); /// ⭐ เพิ่มอันนี้
    res.status(500).json({ error: 'AI analyze failed' });
  }
};

exports.analyzeCategory = async (req, res) => {
  const { title , from_whom} = req.body;
  console.log("✅ analyzeCategory เรียกวิเคราะห์ลักษณะเอกสาร");
  console.log("📥 title ที่รับมา:", title);
  try {
    const result = await analyzeType(title, from_whom);
    //res.json({ result });
    res.json({ category: result.category });
  } catch (error) {
    console.error("❌ analyzeCategory error:", error);
    res.status(500).json({ error: 'AI Category analysis failed' });
  }
};