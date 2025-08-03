// // server/utils/gemini.js
// const { GoogleGenerativeAI } = require('@google/generative-ai');

// const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// async function analyzeDocument(title, groups) {
//   const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

//   const prompt = `หัวข้อเอกสาร: "${title}"

// รายชื่อกลุ่มที่สามารถเลือกได้ในคณะวิศวกรรมศาสตร์:
// ${groups.map((group, index) => `${index + 1}. ${group}`).join("\n")}

// **เงื่อนไขสำคัญ:**
// - ห้ามแต่งกลุ่มใหม่ขึ้นมาเอง
// - ให้เลือกได้แค่ 1 กลุ่มเท่านั้นในรายการที่ให้
// - หากไม่มีคำที่ตรง ให้เลือกกลุ่มที่ใกล้เคียงที่สุดจากรายการเท่านั้น
// **ตอบกลับเฉพาะ JSON เท่านั้น ห้ามใส่คำอธิบายใด ๆ เพิ่มเติม**
// ตอบกลับเป็น JSON เท่านั้น:
// {
//   "group": "ชื่อกลุ่มจากรายการ",
//   "sendType": "เวียน/ส่งออก"
// }
// `;

//   const result = await model.generateContent(prompt);
//   const response = await result.response;
//   const text = response.text();
//   console.log("📥 AI raw response:", text);

//   const match = text.match(/\{[\s\S]*?\}/);
// if (!match) {
//   throw new Error("AI ไม่ได้ตอบกลับในรูปแบบ JSON ที่คาดไว้");
// }

// let json;
// try {
//   json = JSON.parse(match[0]);
// } catch (e) {
//   console.error("❌ JSON parse error:", match[0]); // บันทึกเนื้อหาเพื่อตรวจสอบ
//   throw new Error("ไม่สามารถแปลง JSON ได้จาก AI: " + e.message);
// }

//   const normalize = (str) => str.replace(/\s+/g, ' ').trim();

// const isValid = groups
//   .map(normalize)
//   .includes(normalize(json.group));

// if (!isValid) {
//   throw new Error(`AI เลือกกลุ่มที่ไม่มีอยู่จริง: ${json.group}`);
// }


//   return json;
// }

// // 🆕 ใช้ใน FirstStepDoc — วิเคราะห์ลักษณะเอกสาร
// async function analyzeType(title, from_whom) {
//   const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

//   const prompt = `หัวข้อเอกสาร: "${title}"
//                   จาก: "${from_whom}"


// จากหัวข้อเอกสารนี้ ควรวิเคราะห์ว่าเอกสารนี้เป็น "ภายใน" หรือ "ภายนอก"

// ตอบกลับเป็น JSON:
// { "category": "ภายใน" หรือ "ภายนอก" }
// `;

//   const result = await model.generateContent(prompt);
//   const response = await result.response;
//   const textOut = response.text();

//   const match = textOut.match(/\{[\s\S]*\}/);
//   if (!match) throw new Error("AI ไม่ได้ตอบกลับในรูปแบบ JSON ที่คาดไว้");

//   const json = JSON.parse(match[0]);
//   return json;
// }

// module.exports = {
//   analyzeDocument,
//   analyzeType,
// };


// server/utils/gemini.js
const { GoogleGenerativeAI } = require('@google/generative-ai');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function analyzeDocument(title, groups) {
  const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

console.log("📝 หัวข้อ:", title);
console.log("📋 กลุ่มที่ส่งให้ AI เลือก:", groups);

  const prompt = `หัวข้อเอกสาร: "${title}"

รายชื่อกลุ่มที่สามารถเลือกได้ในคณะวิศวกรรมศาสตร์:
${groups.map((group, index) => `${index + 1}. ${group}`).join("\n")}


**เงื่อนไขสำคัญ:**
- ห้ามแต่งกลุ่มใหม่ขึ้นมาเอง
- ต้องพิจารณาจากหน้าที่ของแต่ละกลุ่มให้เหมาะสมกับหัวข้อเอกสาร
- ให้เลือกกลุ่มในรายการที่ให้เท่านั้น
- หากไม่มีคำที่ตรง ให้เลือกกลุ่มที่ใกล้เคียงที่สุดจากรายการที่ให้เท่านั้น
**ตอบกลับเฉพาะ JSON เท่านั้น ห้ามใส่คำอธิบายใด ๆ เพิ่มเติม**
ตอบกลับเป็น JSON เท่านั้น:
{
  "group": "ชื่อกลุ่มจากรายการ",
  "sendType": "เวียน/ส่งออก"
}
`;

  const result = await model.generateContent(prompt);
  const response = await result.response;
  const text = response.text();
  console.log("📥 AI raw response:", text);


  const match = text.match(/\{[\s\S]*?\}/);
if (!match) {
  throw new Error("AI ไม่ได้ตอบกลับในรูปแบบ JSON ที่คาดไว้");
}

let json;
try {
  json = JSON.parse(match[0]);
} catch (e) {
  console.error("❌ JSON parse error:", match[0]); // บันทึกเนื้อหาเพื่อตรวจสอบ
  throw new Error("ไม่สามารถแปลง JSON ได้จาก AI: " + e.message);
}

  const normalize = (str) => str.replace(/\s+/g, ' ').trim();

const isValid = groups
  .map(normalize)
  .includes(normalize(json.group));

if (!isValid) {
  throw new Error(`AI เลือกกลุ่มที่ไม่มีอยู่จริง: ${json.group}`);
}


  return json;
}

// 🆕 ใช้ใน FirstStepDoc — วิเคราะห์ลักษณะเอกสาร
async function analyzeType(title, from_whom) {
  const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

  const prompt = `หัวข้อเอกสาร: "${title}"
                  จาก: "${from_whom}"


จากหัวข้อเอกสารนี้ ควรวิเคราะห์ว่าเอกสารนี้เป็น "ภายใน" หรือ "ภายนอก"

ตอบกลับเป็น JSON:
{ "category": "ภายใน" หรือ "ภายนอก" }
`;

  const result = await model.generateContent(prompt);
  const response = await result.response;
  const textOut = response.text();

  const match = textOut.match(/\{[\s\S]*\}/);
  if (!match) throw new Error("AI ไม่ได้ตอบกลับในรูปแบบ JSON ที่คาดไว้");

  const json = JSON.parse(match[0]);
  return json;
}

module.exports = {
  analyzeDocument,
  analyzeType,
};