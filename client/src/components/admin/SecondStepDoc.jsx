import React, { useState, useRef, useEffect } from "react";
import { useNavigate, useLocation, useParams } from "react-router-dom";
import TwoCalendar from "./TwoCalendar";
import axios from "axios";

const SecondStepDoc = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const textAreaRef = useRef(null);
  const { id } = useParams();

  // ตรวจสอบ id และ location.state
  console.log("ID from useParams:", id);
  console.log("Location state:", location.state);

  // ใช้ id ที่มาจาก URL ในการดึงข้อมูล
  const [document, setDocument] = useState(location.state?.document || null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // State สำหรับ duration
  const [durationOption, setDurationOption] = useState("notSpecified");
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);

  // ดึงข้อมูลจาก API เมื่อมี id
  useEffect(() => {
    const fetchDocument = async () => {
      try {
        console.log("Fetching data for document with ID:", id); // log ก่อนทำการดึงข้อมูล
        setLoading(true); // ตั้งค่า loading เป็น true ก่อนการดึงข้อมูล
        const response = await axios.get(`http://localhost:5000/api/documents/${id}`);
        console.log("API Response:", response.data);
        setDocument(response.data); // อัปเดต state document ด้วยข้อมูลจาก API
      } catch (error) {
        console.error("Error loading document:", error);
        setError("โหลดข้อมูลล้มเหลว");
      } finally {
        setLoading(false); // ตั้งค่า loading เป็น false หลังจากการดึงข้อมูลเสร็จ
      }
    };

    // ถ้าไม่มีข้อมูล document ใน state ให้ดึงข้อมูลจาก API
    if (!document) {
      fetchDocument();
    }
  }, [id, document]); // เพิ่ม id และ document เป็น dependency

  // อัปเดตความสูงของ textarea
  useEffect(() => {
    if (textAreaRef.current && document) {
      textAreaRef.current.style.height = "auto";
      textAreaRef.current.style.height = `${textAreaRef.current.scrollHeight}px`;
    }
  }, [document?.content]);

  // แสดงข้อความโหลดข้อมูลหรือข้อผิดพลาด
  if (loading) return <p className="text-center py-10">กำลังโหลดข้อมูล...</p>;
  if (error) return <p className="text-center py-10 text-red-500">{error}</p>;
  if (!document) return <p className="text-center py-10 text-red-500">ไม่พบเอกสาร ID: {id}</p>;

  // ฟังก์ชันการแก้ไขข้อมูล
  const handleChange = (e) => {
    setDocument({ ...document, [e.target.name]: e.target.value });
  };

  const handleCancel = () => navigate("/inbox");
  const handleBack = () => navigate(-1);
  const handleNextStep = () => navigate("/step-three", { state: { document } });

  return (
    <div className="bg-[#FAF5F5] flex justify-center items-center p-8">
      <div className="bg-white shadow-md rounded-lg border border-[#CDA0A0] w-full max-w-5xl p-8">
        {/* Document Info */}
        <div className="border border-[#CDA0A0] rounded-md p-6 mb-8">
          <h2 className="text-lg font-bold text-[#682727] mb-6">ข้อมูลเอกสาร</h2>

          {/* เรียน */}
          <div className="grid grid-cols-12 gap-4 items-center mb-6">
            <label className="col-span-3 text-[#682727] font-medium text-left">เรียน:</label>
            <div className="col-span-9">
              <textarea
                name="to_whom"
                value={document.to_whom || ""}
                className="border rounded w-full p-2 bg-white resize-none overflow-hidden"
                onChange={handleChange}
                rows="1"
                ref={textAreaRef}
              />
            </div>
          </div>

          {/* จาก */}
          <div className="grid grid-cols-12 gap-4 items-start mb-6">
            <label className="col-span-3 text-[#682727] font-medium text-left">จาก:</label>
            <div className="col-span-9">
              <textarea
                name="from_whom"
                value={document.from_whom || ""}
                className="border rounded w-full p-2 bg-white resize-none overflow-hidden"
                onChange={handleChange}
                rows="1"
                ref={textAreaRef}
              />
            </div>
          </div>

          {/* ระยะเวลาดำเนินการ */}
          <div className="grid grid-cols-12 gap-4 items-center mb-6">
            <label className="col-span-3 text-[#682727] font-medium text-left">ระยะเวลาดำเนินการ:</label>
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
                  selectedDate={startDate}
                  onChange={(date) => setStartDate(date)}
                  disabled={durationOption !== "dateRange"}
                />
                <span>ถึง</span>
                <TwoCalendar
                  selectedDate={endDate}
                  onChange={(date) => setEndDate(date)}
                  disabled={durationOption !== "dateRange"}
                />
              </div>
            </div>
          </div>

          {/* ข้อความแนบท้าย */}
          <div className="grid grid-cols-12 gap-4 items-start">
            <label className="col-span-3 text-[#682727] font-medium text-left">ข้อความแนบท้าย:</label>
            <div className="col-span-9">
              <textarea
                name="document_note"
                value={document.document_note || ""}
                className="border rounded w-full p-2 bg-white resize-none overflow-hidden"
                onChange={handleChange}
                rows="1"
                ref={textAreaRef}
              />
            </div>
          </div>
        </div>

        {/* Buttons */}
        <div className="flex justify-between mt-8">
          <button
            onClick={handleCancel}
            className="bg-white text-[#682727] border border-[#CDA0A0] py-2 px-12 rounded-lg cursor-pointer hover:bg-[#682727] hover:text-white"
          >
            ยกเลิก
          </button>
          <div className="flex gap-4">
            <button
              onClick={handleBack}
              className="bg-white text-[#682727] border border-[#CDA0A0] py-2 px-8 rounded-lg cursor-pointer hover:bg-[#682727] hover:text-white"
            >
              ย้อนกลับ
            </button>
            <button
              onClick={handleNextStep}
              className="bg-[#682727] text-white py-2 px-12 rounded-lg cursor-pointer hover:bg-[#985353]"
            >
              ถัดไป
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SecondStepDoc;