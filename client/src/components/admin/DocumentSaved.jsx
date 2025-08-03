import { React, useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom"; // นำเข้า useParams
import { Box, Paper, Typography, Divider } from "@mui/material";
import WestIcon from "@mui/icons-material/West";
import BorderColorIcon from "@mui/icons-material/BorderColor";
import DriveFileRenameOutlineIcon from "@mui/icons-material/DriveFileRenameOutline";
import NU from "../../assets/NU.png";
import documents from "../../assets/documents.png";

import Alert from "@mui/material/Alert";
import CheckIcon from "@mui/icons-material/Check";
import axios from "axios";
import { BsSendArrowUp } from "react-icons/bs";
import List from "./List";

const DocumentSaved = () => {
  const navigate = useNavigate();
  const { id } = useParams(); // รับ receive_id จาก URL

  console.log("🆔 URL Param ID:", id); // ตรวจสอบค่าที่ได้
  const [savedDocuments, setSavedDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [recipient, setRecipient] = useState(""); // เก็บข้อมูลผู้รับ
  const [isRecipientSelected, setIsRecipientSelected] = useState(false); // ใช้ควบคุมปุ่ม "รับแล้วส่งออก"
  const [showRecipientModal, setShowRecipientModal] = useState(false); // State สำหรับเปิด/ปิด Modal
  const [fileName, setFileName] = useState("");

  useEffect(() => {
    const fetchDocs = async () => {
      try {
        const response = await axios.get(
          "http://localhost:5000/api/documents/receive/get"
        );
        setSavedDocuments(response.data);
      } catch (error) {
        console.error("❌ โหลดเอกสารไม่สำเร็จ:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchDocs();
  }, []);

  const document = savedDocuments.find(
    (doc) => String(doc.receive_id) === String(id)
  );
  console.log("🔍 Found Document:", document);

  if (loading) return <div className="p-8">กำลังโหลด...</div>;

  if (!document) return <div className="p-8 text-red-500">ไม่พบเอกสาร</div>;

  // ฟังก์ชันเรียกเมื่อกด "ส่งถึง"
  const handleRecipientSelect = () => {
    setShowRecipientModal(true); // เปิด Modal
  };

  // ฟังก์ชันสำหรับยืนยันการเลือกผู้รับใน Modal
  const handleConfirmRecipient = (formattedRecipients, sendType) => {
    setRecipient(formattedRecipients);
    setIsRecipientSelected(true);
    // นำทางไปที่หน้า sentbox
    navigate("/admin/sentbox");
    setShowRecipientModal(false); // ปิด Modal
  };

  //รูปแบบวันที่ปัจจุบัน
  const now = new Date();

  const day = now.getDate().toString().padStart(2, "0");
  const month = (now.getMonth() + 1).toString().padStart(2, "0");
  const year = (now.getFullYear() + 543).toString(); // ➕ พ.ศ.

  const formattedDate = `${day}/${month}/${year}`;

  return (
    <div className="flex justify-center items-center p-8">
      <div className="px-18 py-8 bg-[#fbf9f9] rounded-md shadow-md border border-red-900 w-full max-w-6xl mx-auto">
        {/* ปุ่มแอคชัน */}
        <Box className="mb-4 flex justify-between items-center w-full">
          <button
            onClick={() => navigate("/admin/savedbox")}
            className="flex items-center bg-[#fbf9f9] text-black border border-[#5C1D0D] 
                      rounded-lg px-4 py-2 font-bold transition-all 
                      hover:bg-[#682727] hover:text-white cursor-pointer"
          >
            <WestIcon className="mr-2" />
            ย้อนกลับ
          </button>
          <button
            type="button"
            onClick={handleRecipientSelect}
            className="flex items-center border border-[#5C1D0D] 
                        rounded-lg px-4 py-2 gap-4 font-medium transition-all 
                      hover:bg-[#682727] hover:text-white cursor-pointer"
          >
            <BsSendArrowUp className="text-lg" />
            ส่ง
          </button>
        </Box>

        <Paper className="w-full max-w-5xl relative shadow-md border border-slate-300">
          {/* Header */}
          <div className="flex justify-between items-center m-6 ml-6">
            <img src={NU} alt="logo" className="h-12" />

            <div className="flex-1 text-center">
              <Typography variant="h6" className="font-bold">
                มหาวิทยาลัยเนครศวร
              </Typography>
              <Typography variant="body2" className="text-slate-800">
                ระบบจัดการเอกสารสาขาวิศวกรรมศาสตร์
              </Typography>
            </div>
            {/* Urgency level */}
            {["ด่วนที่สุด", "ด่วนมาก", "ด่วน"].includes(
              document.fast_level
            ) && (
              <Typography variant="h6" className="text-red-900 font-bold">
                {document.fast_level}
              </Typography>
            )}
          </div>

          {/* <Divider className="border-red-900" /> */}
          <div className="border border-b-0 border-red-800 mx-2" />

          {/* Signature Box */}

          <Box className="relative mt-6 px-4 md:px-4 lg:absolute lg:right-8 border border-blue-900 rounded-md py-4  bg-blue-50 w-full lg:w-64 max-w-full">
            <Typography
              variant="body1"
              className="font-bold text-center tracking-wide"
            >
              {document.faction_position}
            </Typography>
            <div className="space-y-2 mt-2">
              <div className="flex justify-between items-center">
                <Typography variant="body2">เลขที่:</Typography>
                <Typography
                  variant="body2"
                  className="border-b border-dashed border-gray-400 w-32 text-center"
                >
                  {document.running_number}
                </Typography>
              </div>
              <div className="flex justify-between items-center">
                <Typography variant="body2">วันที่:</Typography>
                <Typography
                  variant="body2"
                  className="border-b border-dashed border-gray-400 w-32 text-center"
                >
                  {document.reserve_date}
                </Typography>
              </div>
              <div className="flex justify-between items-center">
                <Typography variant="body2">เวลา:</Typography>
                <Typography
                  variant="body2"
                  className="border-b border-dashed border-gray-400 w-32 text-center"
                >
                  {document.reserve_time}
                </Typography>
              </div>
            </div>
          </Box>

          {/* ข้อมูลผู้ส่ง */}
          <Box className="my-6 px-4 md:px-6">
            <Typography variant="h6" className="font-bold">
              ข้อมูลผู้ส่ง
            </Typography>
            <div className="grid grid-cols-1 md:grid-cols-[200px_1fr] lg:grid-cols-[200px_420px] gap-x-4 gap-y-4 pt-4 pl-16   text-slate-800 break-words">
              <Typography>จาก :</Typography>
              <Typography>
                {document.from_whom}
              </Typography>
              <Typography>วันที่ส่ง :</Typography>
              <Typography>
                {formattedDate}
                <span className="text-gray-500 ml-2">
                  โดย{document.username}
                </span>
              </Typography>
              <Typography>รูปแบบการส่ง :</Typography>
              <Typography></Typography>
              <Typography>ลงนาม/สั่งการ :</Typography>
              <Typography>{document.signed}</Typography>
            </div>
          </Box>

          {/* ข้อมูลเอกสาร */}
          <Box className="mb-6 px-4 md:px-6">
            <Typography variant="h6" className="font-bold mb-2">
              ข้อมูลเอกสาร
            </Typography>
            <div className="grid grid-cols-1 sm:grid-cols-[200px_1fr] gap-x-4 gap-y-4 pt-4 pl-16 text-slate-800 break-words">
              <Typography>ที่ :</Typography>
              <Typography>
                {document.document_no}
              </Typography>
              <Typography>ระดับชั้นความเร็ว :</Typography>
              <Typography>
                {["ด่วนที่สุด", "ด่วนมาก", "ด่วน"].includes(document.fast_level)
                  ? document.fast_level
                  : "ปกติ"}
              </Typography>
              <Typography>ระดับชั้นความลับ :</Typography>
              <Typography>
                {document.confidentiality_level || "ปกติ"}
              </Typography>
              <Typography>ประเภทเอกสาร :</Typography>
              <Typography>
                {document.document_type || "ทั่วไป"}
              </Typography>
              <Typography>วันที่เอกสาร :</Typography>
              <Typography>
                {document.document_date}
              </Typography>
              <Typography>เรียน :</Typography>
              <Typography>
                {document.to_whom}
              </Typography>
              <Typography>จาก :</Typography>
              <Typography>
                {document.from_whom}
              </Typography>
              <Typography>เรื่อง :</Typography>
              <Typography>{document.title}</Typography>
            </div>
          </Box>

          {/* ระยะเวลาดำเนินการเอกสาร */}
          <Box className="mb-6 px-4 md:px-6">
            <Typography variant="h6" className="font-bold mb-2">
              ระยะเวลาดำเนินการเอกสาร
            </Typography>
            <div className="grid grid-cols-1 sm:grid-cols-[200px_1fr] gap-x-4 gap-y-2.5 pt-4 pl-16 text-slate-800 break-words">
              <Typography>เริ่มดำเนินการวันที่ :</Typography>
              <Typography>
                {document["process_time"]?.split(" ถึง ")[0]}
              </Typography>
              <Typography>ดำเนินการเสร็จภายในวันที่ :</Typography>
              <Typography>
                {document["process_time"]?.split(" ถึง ")[1]}
              </Typography>
            </div>
          </Box>

          {/* ข้อความแบบท้าย */}
          <Box className="py-4 px-6">
            <Typography variant="h6" className="font-bold pb-4">
              ข้อความแบบท้าย/หมายเหตุ
            </Typography>
            <div className="border border-red-800 p-3 rounded-md bg-gray-50">
              <Typography variant="body1" className="text-slate-800  indent-8">
               {document.document_note}
              </Typography>
            </div>
          </Box>

          <Divider variant="middle" />

          {/* ข้อความแบบท้าย */}
          <Box className="my-6 pl-6 pr-6">
            <Typography variant="h6" className="mb-2">
              เอกสารที่แนบ:
            </Typography>

            <div className="flex flex-col items-center">
              <a
                href={document.pdf_url} // ดึงจาก backend
                target="_blank"
                rel="noopener noreferrer"
              >
                <img
                  src={documents}
                  alt="เอกสารแนบ"
                  className="h-12 cursor-pointer"
                />
              </a>

              <div className="flex justify-center mt-2 w-full">
                <Typography variant="caption" className="text-center">
                  ชื่อเอกสาร: {document?.pdf_url?.split("/").pop()}
                </Typography>
              </div>
            </div>
          </Box>

          {/* Footer */}
        </Paper>
        {/* Modal   bg-black/50*/}
        {showRecipientModal && (
          <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-50">
            <div className="bg-white  backdrop-blur-md rounded-lg shadow-lg w-full max-w-xl p-8 relative">
              <List
                receive_id={document.receive_id} //ส่งเลขรับที่ได้จากเอกสาร
                mode="immediate"
                onClose={() => setShowRecipientModal(false)} // ปิด Modal
                onConfirm={handleConfirmRecipient} // ส่งค่ากลับ
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DocumentSaved;
