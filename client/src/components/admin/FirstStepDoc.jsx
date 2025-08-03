import React, { useEffect, useState } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import BuddhistCalendar from "./BuddhistCalendar"; // นำเข้า Component ปฏิทิน
import TwoCalendar from "./TwoCalendar";
import axios from "axios";

import documents from "../../assets/documents.png";
import p from "../../assets/p.png";

const FirstStepDoc = () => {
  const navigate = useNavigate();
  const { id } = useParams(); // ดึง document_id จาก URL
  const location = useLocation();
  const runningNumber = location.state?.running_number;

  // ✅ โหลดค่าจาก sessionStorage หรือ state ที่ถูกส่งกลับมา
  const [document, setDocument] = useState(() => {
    return (
      location.state?.document ||
      JSON.parse(sessionStorage.getItem("documentData") || "{}")
    );
  });
  const [loading, setLoading] = useState(true);
  const [durationOption, setDurationOption] = useState("notSpecified");
  const [startedOn, setStartedOn] = useState(null);
  const [finishedOn, setFinishedOn] = useState(null);

  // ............ วิเคราะห์ "ลักษณะ" ด้วย AI .............
  const [suggestedCategory, setSuggestedCategory] = useState(null);

  useEffect(() => {
    setLoading(true);

    //ถ้ามี state จาก ThirdStepDoc ให้ใช้ค่านั้นทันที
    if (location.state?.document) {
      setDocument(location.state.document);
      sessionStorage.setItem(
        "documentData",
        JSON.stringify(location.state.document)
      );
      setLoading(false);
      return;
    }

    //โหลดจาก sessionStorage ถ้ามีค่า
    const storedData = sessionStorage.getItem("documentData");
    if (storedData) {
      const savedDoc = JSON.parse(storedData);
      if (savedDoc.id === Number(id)) {
        setDocument(savedDoc);
        setLoading(false);
        return;
      }
    }

    // ❗ โหลดจาก API เฉพาะถ้าไม่มีข้อมูล
    fetchDocumentFromAPI(id);
  }, [id, location.state]); // ✅ จะโหลด API ใหม่เฉพาะเมื่อ id เปลี่ยน
  console.log(
    "ก่อนกดถัดไป:",
    JSON.parse(sessionStorage.getItem("documentData"))
  );

  // ............ วิเคราะห์ "ลักษณะ" ด้วย AI .............
  useEffect(() => {
    console.log("🎯 document.title:", document.title);
    console.log("🎯 document.title:", document.from_whom);

    const analyzeCategory = async () => {
      if (
        !document.title ||
        document.title.trim() === "" ||
        !document.from_whom ||
        document.from_whom.trim() === ""
      )
        return;

      try {
        console.log("📨 กำลังวิเคราะห์หัวข้อ:", document.title);

        console.log("📬 กำลังวิเคราะห์ผู้ส่ง:", document.from_whom);

        const response = await axios.post(
          "http://localhost:5000/api/analyze-type",
          {
            title: document.title,
            from_whom: document.from_whom,
          }
        );
        console.log("💬 Response จาก AI:", response.data);
        if (response.data?.category) {
          console.log("🤖 หมวดหมู่ที่ AI แนะนำ:", response.data.category);
          setSuggestedCategory(response.data.category); // เช่น "ภายใน" หรือ "ภายนอก"
        }
      } catch (error) {
        console.error("วิเคราะห์ลักษณะผิดพลาด:", error);
      }
    };

    analyzeCategory();
  }, [document.title, document.from_whom]);
  useEffect(() => {
    if (!document.category && suggestedCategory) {
      setDocument((prev) => ({ ...prev, category: suggestedCategory }));
    }
  }, [suggestedCategory]);

  // ฟังก์ชันช่วยดึงข้อมูลจาก API
  const fetchDocumentFromAPI = (docId) => {
    axios
      .get(`http://localhost:5000/api/documents/${docId}`)
      .then((response) => {
        const docData = Array.isArray(response.data)
          ? response.data[0]
          : response.data;
        setDocument(docData);
        sessionStorage.setItem("documentData", JSON.stringify(docData));
      })
      .catch((error) => {
        console.error("Error loading document:", error);
        setDocument(null);
      })
      .finally(() => setLoading(false));
  };
  // เมื่อมีการเปลี่ยนแปลงข้อมูลใน form ให้บันทึกลง localStorage
  useEffect(() => {
    if (Object.keys(document).length > 0) {
      sessionStorage.setItem("documentData", JSON.stringify(document)); // บันทึกลง localStorage
    }
  }, [document]); // ใช้ useEffect เพื่ออัปเดต localStorage เมื่อ document เปลี่ยนแปลง

  if (loading) {
    return <p>Loading...</p>;
  }

  if (!document) {
    return <p className="text-red-500">ไม่พบเอกสาร ID: {id}</p>;
  }

  const parseBuddhistDate = (dateString) => {
    if (!dateString) return new Date(); // ถ้าไม่มีข้อมูลให้ใช้วันที่ปัจจุบัน

    try {
      // รูปแบบ "DD-MM-YYYY HH:mm"
      if (dateString.includes("-")) {
        const [day, month, yearPart] = dateString.split("-");
        const year = parseInt(yearPart.split(" ")[0], 10);
        // แปลงจาก พ.ศ. เป็น ค.ศ.
        const christianYear = year > 2500 ? year - 543 : year;
        return new Date(
          christianYear,
          parseInt(month, 10) - 1,
          parseInt(day, 10)
        );
      }

      // รูปแบบ "DD/MM/YYYY" (พ.ศ.)
      if (dateString.includes("/")) {
        const [day, month, year] = dateString.split("/").map(Number);
        // แปลงจาก พ.ศ. เป็น ค.ศ.
        const christianYear = year > 2500 ? year - 543 : year;
        return new Date(christianYear, month - 1, day);
      }

      return new Date();
    } catch (error) {
      console.error("Error parsing date:", error, dateString);
      return new Date();
    }
  };

  // อัปเดตค่าข้อมูลเมื่อมีการแก้ไข
  const handleChange = (e) => {
    const { name, value } = e.target;
    setDocument((prevDoc) => ({
      ...prevDoc,
      [name]:
        value ||
        (name === "signed_by"
          ? "เพื่อทราบ"
          : name === "documentType"
          ? "ทั่วไป"
          : // : name === "fast_level"
            // ? "ปกติ"
            ""),
    }));
  };

  // อัปเดตวันที่เมื่อเปลี่ยนแปลงใน BuddhistCalendar
  const handleDateChange = (field, newDate) => {
    if (!(newDate instanceof Date)) return;

    const day = newDate.getDate();
    const month = newDate.getMonth() + 1;
    // ใช้ปี ค.ศ. จาก Date object และแปลงเป็น พ.ศ.
    const year = newDate.getFullYear() + 543;

    console.log(`Updated ${field}: ${day}-${month}-${year}`); // ตรวจสอบค่า

    setDocument({ ...document, [field]: `${day}-${month}-${year}` });
  };

  const handleCancel = () => navigate("/admin/inbox");

  const handleNextStep = () => {
    const currentDate = new Date();
    const formattedDate = `${currentDate.getDate()}/${
      currentDate.getMonth() + 1
    }/${currentDate.getFullYear() + 543}`;

    const docData = {
      ...document,
      signedOrdered: document.signedOrdered || "เพื่อทราบ",
      documentType: document.documentType || "ทั่วไป",
      //urgencyLevel: document.urgencyLevel || "ปกติ",
      privacyLevel: document.privacyLevel || "ปกติ", //ความลับ
      startedOn: startedOn
        ? `${startedOn.getDate()}/${startedOn.getMonth() + 1}/${
            startedOn.getFullYear() + 543
          }`
        : formattedDate,
      finishedOn: finishedOn
        ? `${finishedOn.getDate()}/${finishedOn.getMonth() + 1}/${
            finishedOn.getFullYear() + 543
          }`
        : "ไม่กำหนดระยะการดำเนินการ",
    };

    console.log("Document data:", docData);
    sessionStorage.setItem("documentData", JSON.stringify(docData));
    navigate(`/admin/step-three/${id}`, {
      state: {
        document: docData,
        running_number: location.state?.running_number,
      },
    }); // ✅ docData รวมค่าจาก document ส่งค่าไป ThirdStepDoc
  };

  console.log(id);

  return (
    <div className="min-h-screen bg-[#FAF5F5] flex justify-center items-center p-8">
      <div className="bg-white shadow-md rounded-lg border border-[#682727] w-full max-w-5xl p-8">
        {/* Document Info */}
        <div className="border border-[#CDA0A0] rounded-md p-6 mb-8">
          <div className="grid grid-cols-12 gap-4 items-center mb-6">
            <label className="col-span-3 text-[#682727] font-medium text-left">
              เลขรับ:
            </label>
            <div className="col-span-9">
              <input
                type="text"
                name="file"
                value={runningNumber}
                className="border rounded w-full p-2 bg-gray-100 text-gray-700 cursor-not-allowed"
                readOnly // ✅ ใส่ readOnly เพื่อไม่ให้แก้ไข
              />
            </div>
          </div>

          {/* ............ วิเคราะห์ "ลักษณะ" ด้วย AI ............. */}
          <div className="grid grid-cols-12 gap-4 items-center mb-6">
            <label className="col-span-3 text-[#682727] font-medium text-left">
              หมวดหมู่:
            </label>
            <div className="col-span-9">
              <select
                name="category"
                value={document.category || ""}
                className="border rounded w-full p-2 bg-white cursor-pointer"
                onChange={handleChange}
              >
                {/* {suggestedCategory && (
                <option disabled value="">
                 {suggestedCategory}
                </option>
                 )} */}
                <option>ภายนอก</option>
                <option>ภายใน</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-12 gap-4 items-center mb-6">
            <label className="col-span-3 text-[#682727] font-medium text-left">
              วันที่เข้า:
            </label>
            <div className="col-span-9">
              <BuddhistCalendar
                selectedDate={parseBuddhistDate(document.created_at)}
                onDateChange={(newDate) =>
                  handleDateChange("created_at", newDate)
                }
              />
            </div>
          </div>

          <div className="grid grid-cols-12 gap-4 items-center mb-6">
            <label className="col-span-3 text-[#682727] font-medium text-left">
              ลงนาม:
            </label>
            <div className="col-span-9">
              <select
                name="signed_by"
                value={document.signed_by || "เพื่อทราบ"}
                className="border rounded w-full p-2 bg-white cursor-pointer"
                onChange={handleChange}
              >
                <option>เพื่ออนุมัติ</option>
                <option>เพื่อทราบ</option>
                <option>เพื่อพิจารณา</option>
                <option>เพื่อประชาสัมพันธ์</option>
                <option>เพื่อดำเนินการ</option>
                <option>เพื่อลงนาม</option>
                <option>เพื่อกำกับตรวจสอบ</option>
                <option>เชิญประชุม</option>
                <option>เพื่อรับรองเอกสาร</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-12 gap-4 items-start">
            <label className="col-span-3 text-[#682727] font-medium text-left">
              เรื่อง:
            </label>
            <div className="col-span-9">
              <textarea
                name="title"
                value={document.title || ""}
                className="border rounded w-full p-2 bg-white resize-none overflow-hidden"
                onChange={handleChange}
                rows="1"
                ref={(el) => {
                  if (el) {
                    el.style.height = "auto"; // ล้างค่าความสูงก่อน
                    el.style.height = el.scrollHeight + "px"; // ปรับขนาดตามข้อความ
                  }
                }}
              />
            </div>
          </div>
        </div>

        {/* ข้อมูลเอกสาร */}
        <div className="border border-[#CDA0A0] rounded-md p-6">
          <h2 className="text-lg font-bold text-[#682727] mb-6">
            ข้อมูลเอกสาร
          </h2>

          <div className="grid grid-cols-12 gap-4 items-center mb-6">
            <label className="col-span-3 text-[#682727] font-medium text-left">
              วันที่เอกสาร:
            </label>
            <div className="col-span-9">
              <BuddhistCalendar
                selectedDate={parseBuddhistDate(document.document_date)}
                onDateChange={(newDate) =>
                  handleDateChange("document_date", newDate)
                }
              />
            </div>
          </div>

          <div className="grid grid-cols-12 gap-4 items-center mb-6">
            <label className="col-span-3 text-[#682727] font-medium text-left">
              เลขหนังสือ:
            </label>
            <div className="col-span-9">
              <input
                type="text"
                name="document_no"
                value={document.document_no || ""}
                className="border rounded w-full p-2 bg-white"
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="grid grid-cols-12 gap-4 items-center mb-6">
            <label className="col-span-3 text-[#682727] font-medium text-left">
              ประเภทเอกสาร:
            </label>
            <div className="col-span-9">
              <select
                name="documentType"
                value={document.documentType || "ทั่วไป"}
                className="border rounded w-full p-2 bg-white cursor-pointer"
                onChange={handleChange}
              >
                <option>ทั่วไป</option>
                <option>หนังสือภายนอก</option>
                <option>บันทึกข้อความ</option>
                <option>คำสั่ง</option>
                <option>ระเบียบ</option>
                <option>ข้อบังคับ</option>
                <option>ประกาศ</option>
                <option>แถลงการณ์</option>
                <option>หนังสือรับรอง</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-12 gap-4 items-center mb-6">
            <label className="col-span-3 text-[#682727] font-medium text-left">
              ระดับชั้นความเร็ว:
            </label>
            <div className="col-span-9">
              <select
                name="fast_level"
                value={document.fast_level ?? "ปกติ"}
                className="border rounded w-full p-2 bg-white cursor-pointer"
                onChange={handleChange}
              >
                <option>ปกติ</option>
                <option>ด่วน</option>
                <option>ด่วนมาก</option>
                <option>ด่วนที่สุด</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-12 gap-4 items-center mb-6">
            <label className="col-span-3 text-[#682727] font-medium text-left">
              ระดับชั้นความลับ:
            </label>
            <div className="col-span-9">
              <select
                name="privacyLevel"
                value={document.privacyLevel || "ปกติ"}
                className="border rounded w-full p-2 bg-white cursor-pointer"
                onChange={handleChange}
              >
                <option>ปกติ</option>
                <option>ลับ</option>
                <option>ลับมาก</option>
                <option>ลับที่สุด</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-12 gap-4 items-center mb-6">
            <label className="col-span-3 text-[#682727] font-medium text-left">
              เรียน:
            </label>
            <div className="col-span-9">
              <textarea
                name="to_whom"
                value={document.to_whom || ""}
                className="border rounded w-full p-2 bg-white resize-none overflow-hidden"
                onChange={handleChange}
                rows="1"
                ref={(el) => {
                  if (el) {
                    el.style.height = "auto"; // ล้างค่าความสูงก่อน
                    el.style.height = el.scrollHeight + "px"; // ปรับขนาดตามข้อความ
                  }
                }}
              />
            </div>
          </div>
          {/* จาก */}
          <div className="grid grid-cols-12 gap-4 items-start mb-6">
            <label className="col-span-3 text-[#682727] font-medium text-left">
              จาก:
            </label>
            <div className="col-span-9">
              <textarea
                name="from_whom"
                value={document.from_whom}
                className="border rounded w-full p-2 bg-white resize-none overflow-hidden"
                onChange={handleChange}
                rows="1"
                ref={(el) => {
                  if (el) {
                    el.style.height = "auto"; // ล้างค่าความสูงก่อน
                    el.style.height = el.scrollHeight + "px"; // ปรับขนาดตามข้อความ
                  }
                }}
              />
            </div>
          </div>
          {/* ระยะเวลาดำเนินการ */}
          <div className="grid grid-cols-12 gap-4 items-center mb-6">
            <label className="col-span-3 text-[#682727] font-medium text-left">
              ระยะเวลาดำเนินการ:
            </label>
            <div className="col-span-9">
              <div className="flex items-center gap-4">
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="duration"
                    checked={durationOption === "notSpecified"}
                    onChange={() => setDurationOption("notSpecified")}
                    className="mr-2"
                  />
                  ไม่ระบุ
                </label>
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="duration"
                    checked={durationOption === "dateRange"}
                    onChange={() => setDurationOption("dateRange")}
                    className="mr-2"
                  />
                  เริ่มวันที่
                </label>
                <TwoCalendar
                  selectedDate={startedOn}
                  onChange={(date) => setStartedOn(date)}
                  disabled={durationOption !== "dateRange"}
                />
                <span>ถึง</span>
                <TwoCalendar
                  selectedDate={finishedOn}
                  onChange={(date) => setFinishedOn(date)}
                  disabled={durationOption !== "dateRange"}
                />
              </div>
            </div>
          </div>
          {/* ข้อความแนบท้าย */}
          <div className="grid grid-cols-12 gap-4 items-start">
            <label className="col-span-3 text-[#682727] font-medium text-left">
              ข้อความแนบท้าย:
            </label>
            <div className="col-span-9">
              <textarea
                name="contented"
                value={document.contented}
                className="border rounded w-full p-2 bg-white resize-none overflow-hidden"
                onChange={handleChange}
                rows="1"
                ref={(el) => {
                  if (el) {
                    el.style.height = "auto"; // ล้างค่าความสูงก่อน
                    el.style.height = el.scrollHeight + "px"; // ปรับขนาดตามข้อความ
                  }
                }}
              />
            </div>
          </div>
          <div className="flex flex-col items-center justify-center">
            {document.pdf_url && (
              <div className="mt-4 text-center flex flex-col items-center justify-center">
                <a
                  href={document.pdf_url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <img
                    src={p}
                    alt="เอกสารแนบ"
                    className="w-24 h-24 cursor-pointer mt-2"
                  />
                </a>
                <label className="text-[#682727] font-medium mt-2">
                  {document.pdf_url.split("/").pop()}
                </label>
              </div>
            )}
          </div>
        </div>

        <div className="flex justify-between mt-8">
          <button
            onClick={handleCancel}
            className="bg-white text-[#682727] border border-red-900 py-2 px-8 rounded-lg shadow cursor-pointer hover:bg-[#682727] hover:text-white"
          >
            ยกเลิก
          </button>
          <button
            onClick={handleNextStep}
            className="bg-red-900 text-white py-2 px-8 rounded-lg shadow cursor-pointer hover:bg-[#682727]"
          >
            ถัดไป
          </button>
        </div>
      </div>
    </div>
  );
};

export default FirstStepDoc;
