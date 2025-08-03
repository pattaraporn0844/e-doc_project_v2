import { React, useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom"; // นำเข้า useParams
import { Box, Paper, Typography, Divider } from "@mui/material";
import WestIcon from "@mui/icons-material/West";
import BorderColorIcon from "@mui/icons-material/BorderColor";
import DriveFileRenameOutlineIcon from "@mui/icons-material/DriveFileRenameOutline";
import NU from "../../assets/NU.png";
import documents from "../../assets/documents.png";
import PeopleAltIcon from "@mui/icons-material/PeopleAlt";
import Alert from "@mui/material/Alert";
import CheckIcon from "@mui/icons-material/Check";
import axios from "axios";

const DocumentSent = () => {
  const navigate = useNavigate();
  const { id } = useParams(); // ดึง ID จาก URL
  const [documentsData, setDocumentsData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [formattedReceivers, setFormattedReceivers] = useState("");

  const generateSendOutText = (receivers) => {
    // กรองไม่ให้ชื่อซ้ำ (โดยใช้ faction_position + username เป็น key)
    const unique = new Map();

    receivers.forEach(({ username, faction_position }) => {
      const key = `${faction_position}-${username}`;
      if (!unique.has(key)) {
        unique.set(key, { faction_position, username });
      }
    });

    // แปลงเป็น array และจัดเรียงตามตำแหน่ง
    const sorted = Array.from(unique.values()).sort((a, b) =>
      a.faction_position.localeCompare(b.faction_position)
    );

    // สร้างข้อความส่งออก
    let output = "ส่งออก:";
    sorted.forEach(({ faction_position, username }) => {
      output += `\n- ${faction_position}: ${username}`;
    });

    return output;
  };

  useEffect(() => {
    const fetchDoc = async () => {
      try {
        const response = await axios.get(
          `http://localhost:5000/api/sent/receive/${id}`
        );
        const data = response.data;
        setDocumentsData(data);
        const formatted = generateSendOutText(data.receivers || []);
        setFormattedReceivers(formatted);
      } catch (error) {
        console.error("❌ โหลดเอกสารไม่สำเร็จ:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDoc();
  }, [id]);

  if (isLoading) {
    return (
      <div className="text-center text-gray-600 text-xl p-6">
        กำลังโหลดเอกสาร...
      </div>
    );
  }

  // const urgencylevel = "ด่วนที่สุด"; // สามารถเปลี่ยนเป็น "ด่วน", "ด่วนมาก", หรือ "ปกติ" เพื่อทดสอบ

  return (
    <div className="flex justify-center items-center p-8">
      <div className="px-18 py-8 bg-[#fbf9f9] rounded-md shadow-md border border-red-900 w-full max-w-6xl mx-auto">
        {/* ปุ่มแอคชัน */}
        <Box className="mb-4 flex justify-between items-center w-full">
          <button
            onClick={() => navigate("/admin/sentbox")}
            className="flex items-center bg-[#fbf9f9] text-black border border-[#5C1D0D] 
                      rounded-lg px-4 py-2 font-bold transition-all 
                      hover:bg-[#682727] hover:text-white cursor-pointer"
          >
            <WestIcon className="mr-2" />
            ย้อนกลับ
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
              documentsData.fast_level
            ) && (
              <Typography variant="h6" className="text-red-900 font-bold">
                {documentsData.fast_level}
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
              {documentsData.sender?.faction_position}
            </Typography>
            <div className="space-y-2 mt-2">
              <div className="flex justify-between items-center">
                <Typography variant="body2">เลขที่:</Typography>
                <Typography
                  variant="body2"
                  className="border-b border-dashed border-gray-400 w-32 text-center"
                >
                  {documentsData.running_number}
                </Typography>
              </div>
              <div className="flex justify-between items-center">
                <Typography variant="body2">วันที่:</Typography>
                <Typography
                  variant="body2"
                  className="border-b border-dashed border-gray-400 w-32 text-center"
                >
                  {documentsData.receive_date_day}
                </Typography>
              </div>
              <div className="flex justify-between items-center">
                <Typography variant="body2">เวลา:</Typography>
                <Typography
                  variant="body2"
                  className="border-b border-dashed border-gray-400 w-32 text-center"
                >
                  {documentsData.receive_date_time}
                </Typography>
              </div>
            </div>
          </Box>

          {/* ข้อมูลผู้ส่ง */}
          <Box className="my-6 px-4 md:px-6">
            <Typography variant="h6" className="font-bold">
              ข้อมูลผู้ส่ง
            </Typography>
            <div className="grid grid-cols-1 md:grid-cols-[200px_1fr] lg:grid-cols-[200px_420px] gap-x-4 gap-y-4 pt-4 pl-16 text-slate-800 break-words">
              <Typography>จาก :</Typography>
              <Typography>
                {documentsData.from_whom}
              </Typography>
              <Typography>วันที่ส่ง :</Typography>
              <Typography>
                {documentsData.sent_at}
                <span className="text-gray-500 ml-2">
                  โดย{documentsData.sender?.username}
                </span>
              </Typography>
              <Typography>รูปแบบการส่ง :</Typography>
              <Typography>
                {documentsData.format_send}
              </Typography>
              <Typography>ลงนาม/สั่งการ :</Typography>
              <Typography>
                {documentsData.signed}
              </Typography>
            </div>
          </Box>

          {/* ข้อมูลเอกสาร */}
          <Box className="mb-6 px-4 md:px-6">
            <Typography variant="h6" className="font-bold mb-2">
              ข้อมูลเอกสาร
            </Typography>
            <div className="grid grid-cols-1 sm:grid-cols-[200px_1fr] gap-x-4 gap-y-4 pt-4 pl-16 text-slate-800 break-word">
              <Typography>ที่ :</Typography>
              <Typography>
                {documentsData.document_no}
              </Typography>
              <Typography>ระดับชั้นความเร็ว :</Typography>
              <Typography>
                {["ด่วนที่สุด", "ด่วนมาก", "ด่วน"].includes(
                  documentsData.fast_level
                )
                  ? documentsData.fast_level
                  : "ปกติ"}
              </Typography>
              <Typography>ระดับชั้นความลับ :</Typography>
              <Typography>
                {documentsData.confidentiality_level}
              </Typography>
              <Typography>ประเภทเอกสาร :</Typography>
              <Typography>
                {documentsData.document_type}
              </Typography>
              <Typography>วันที่เอกสาร :</Typography>
              <Typography>
                {documentsData.document_date}
              </Typography>
              <Typography>เรียน :</Typography>
              <Typography>
                {documentsData.to_whom}
              </Typography>
              <Typography>จาก :</Typography>
              <Typography>
                {documentsData.from_whom}
              </Typography>
              <Typography>เรื่อง :</Typography>
              <Typography>
                {documentsData.title}
              </Typography>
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
                {documentsData["process_time"]?.split(" ถึง ")[0]}
              </Typography>
              <Typography>ดำเนินการเสร็จภายในวันที่ :</Typography>
              <Typography>
                {documentsData["process_time"]?.split(" ถึง ")[1]}
              </Typography>
            </div>
          </Box>

          <Divider variant="middle" />

          {/* ข้อความแบบท้าย */}
          <Box className="py-4 px-6">
            <Typography variant="h6" className="font-bold pb-4">
              ข้อความแบบท้าย/หมายเหตุ
            </Typography>
            <div className="border border-red-800 p-3 rounded-md bg-gray-50">
              <Typography variant="body1" className="text-slate-800  indent-8">
                {documentsData.document_note}
              </Typography>
            </div>
          </Box>

          {/* เอกสารที่แนบ */}
          <Box className="my-6 pl-6 pr-6">
            <Typography variant="h6" className="mb-2">
              เอกสารที่แนบ:
            </Typography>

            <div className="flex flex-col items-center">
              {/* คลิกที่รูปเพื่อเปิด PDF */}
              <a
                href={documentsData.pdf_url}
                target="_blank"
                rel="noopener noreferrer"
              >
                <img
                  src={documents}
                  alt="เอกสารแนบ"
                  className="h-12 cursor-pointer"
                />
              </a>

              {/* แสดงชื่อเอกสาร (ดึงจาก JSON) */}
              <div className="flex justify-center mt-2 w-full">
                <Typography variant="caption" className="text-center">
                  ชื่อเอกสาร: {documentsData.pdf_url.split("/").pop()}
                </Typography>
              </div>
            </div>
          </Box>

          {/* Footer */}
        </Paper>
        {/* className="p-2 rounded-lg hover:bg-[#D7CBCB]" */}
        <div className="mt-8 p-4 grid grid-cols-9 items-start border border-red-900 rounded-xs">
          <div className="col-span-1 flex items-center">
            <label className="text-black mr-2">ส่งถึง</label>

            <PeopleAltIcon className="text-[#5C1D0D] text-xl" />
          </div>

          {/* เปลี่ยนเป็น <textarea> */}
          <textarea
            value={formattedReceivers}
            readOnly
            className="col-span-8 px-4 py-2 border border-[#D7CBCB] rounded-lg bg-[#f8f5f4] text-slate-800 whitespace-pre-line"
            style={{
              width: "100%", // กว้างเต็มที่
              minHeight: "120px", // ความสูงขั้นต่ำ
              resize: "none", // ป้องกันการปรับขนาด
            }}
          />
        </div>
      </div>
    </div>
  );
};

export default DocumentSent;
