import { React, useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom"; // นำเข้า useParams
import { Box, Paper, Typography, Divider } from "@mui/material";
import WestIcon from "@mui/icons-material/West";
import BorderColorIcon from "@mui/icons-material/BorderColor";
import NU from "../../assets/NU.png";
import documents from "../../assets/documents.png";
import axios from "axios";

const DocumentViewer = () => {
  const navigate = useNavigate();
  const { id } = useParams(); // id คือ receive_id จาก URL เช่น /document/3
  const [documentsData, setDocumentsData] = useState([]);

  //state เกี่ยวกับการกดรับเอกสารและดึงข้อมูล
  const [isSigned, setIsSigned] = useState(false);
  const [isDisabled, setIsDisabled] = useState(false);
  const [signatureInfo, setSignatureInfo] = useState({
    date: "", // เช่น "16/05/2568"
    time: "", // เช่น "17:51"
    runningNumber: "", // เช่น "004/2568"
    position: "", // เช่น "Staff" หรือ "คณะวิศวกรรมฯ"
  });

  const user = JSON.parse(localStorage.getItem("user")); // ดึง userId จาก localStorage

  useEffect(() => {
    let isMounted = true;
    if (user?.userId) {
      // 1. โหลดข้อมูลเอกสาร
      axios
        .get(
          `http://localhost:5000/api/documents/user/sent/${user.userId}/${id}`
        )
        .then((res) => {
          if (isMounted) setDocumentsData(res.data);
        })
        .catch((err) => {
          if (isMounted) console.error("โหลดเอกสารผิดพลาด:", err);
        });

      // 2. ตรวจสอบว่าเคยกดรับเอกสารหรือยัง
      axios
        .get(
          `http://localhost:5000/api/documents/user/received/${user.userId}/${id}`
        )
        .then((res) => {
          const data = res.data;
          if (data.received_date && isMounted) {
            setSignatureInfo({
              date: data.received_date,
              time: data.received_time,
              runningNumber: data.running_number,
              position: data.faction_position,
            });
            setIsSigned(true);
            setIsDisabled(true); // ปิดปุ่มถ้าเคยรับแล้ว
          }
        })
        .catch((error) => {
          if (error.response?.status === 404) {
        // ยังไม่กดรับ ไม่ต้องแสดง error
        console.log("ℹ️ เอกสารนี้ยังไม่ได้ถูกกดรับ");
      } else {
        console.error("❌ ตรวจสอบสถานะเอกสารผิดพลาด:", error);
      }
        });
    }

    return () => {
      isMounted = false;
    };
  }, [id, user?.userId]);

  if (documentsData.length === 0) {
    return (
      <div className="text-center text-gray-600 text-xl p-6">
        กำลังโหลดเอกสาร...
      </div>
    );
  }

  // const handleSign = () => {
  //   const now = new Date();
  //   const formattedDate = now.toLocaleDateString("th-TH", {
  //     year: "numeric",
  //     month: "2-digit",
  //     day: "2-digit",
  //   });
  //   const formattedTime = now.toLocaleTimeString("th-TH", {
  //     hour: "2-digit",
  //     minute: "2-digit",
  //   });
  //   setCurrentDateTime({ date: formattedDate, time: formattedTime });
  //   setIsSigned(true);
  // };

  const handleReceiveDocument = async (user_id, receive_id) => {
    try {
      //1. ส่ง patch เพื่อบันทึก
      const res = await axios.patch(
        "http://localhost:5000/api/documents/user/received",
        {
          user_id: user.userId,
          receive_id: id, // ✅ ใช้ id จาก useParams
        }
      );
      console.log("✅ เอกสารถูกอัปเดตเป็น received แล้ว:", res.data.message);

      // 2. ดึงข้อมูลใหม่จาก backend ทันที
      const infoRes = await axios.get(
        `http://localhost:5000/api/documents/user/received/${user.userId}/${id}`
      );
      const data = infoRes.data;

      if (data.received_date) {
        setSignatureInfo({
          date: data.received_date,
          time: data.received_time,
          runningNumber: data.running_number,
          position: data.faction_position,
        });
        setIsSigned(true);
        setIsDisabled(true); // ปิดปุ่ม
      }
    } catch (error) {
      console.error("❌ รับเอกสารล้มเหลว:", error);
    }
  };

  return (
    <div className="flex justify-center items-center p-8">
      <div className="px-18 py-8 bg-[#fbf9f9] rounded-md shadow-md border border-red-900 w-full max-w-6xl mx-auto">
        {/* ปุ่มแอคชัน */}
        <Box className="mb-4 flex justify-between items-center w-full">
          <button
            onClick={() => navigate("/user/inbox")}
            className="flex items-center bg-[#fbf9f9] text-black border border-[#5C1D0D] 
                      rounded-lg px-4 py-2 font-bold transition-all 
                      hover:bg-[#682727] hover:text-white cursor-pointer"
          >
            <WestIcon className="mr-2" />
            ย้อนกลับ
          </button>
        </Box>

        <Paper className="w-full max-w-5xl relative shadow-2xl border border-slate-200">
          {/* Header */}
          <div className="flex justify-between items-center m-6 ml-6">
            <img src={NU} alt="logo" className="h-12" />

            <div className="flex-1 text-center">
              <Typography variant="h6" className="font-bold">
                มหาวิทยาลัยเนครศวร
              </Typography>
              <Typography variant="body2" className="text-gray-600">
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
          {isSigned && signatureInfo && (
            <Box className="relative mt-6 px-4 md:px-4 lg:absolute lg:right-8 border border-blue-900 rounded-md py-4  bg-blue-50 w-full lg:w-64 max-w-full">
              <Typography
                variant="body1"
                className="font-bold text-center tracking-wide"
              >
                {signatureInfo.position}
              </Typography>
              <div className="space-y-2 mt-2">
                <div className="flex justify-between items-center">
                  <Typography variant="body2">เลขที่:</Typography>
                  <Typography
                    variant="body2"
                    className="border-b border-dashed border-gray-400 w-32 text-center"
                  >
                    {signatureInfo.runningNumber}
                  </Typography>
                </div>
                <div className="flex justify-between items-center">
                  <Typography variant="body2">วันที่:</Typography>
                  <Typography
                    variant="body2"
                    className="border-b border-dashed border-gray-400 w-32 text-center"
                  >
                    {signatureInfo.date} 
                  </Typography>
                </div>
                <div className="flex justify-between items-center">
                  <Typography variant="body2">เวลา:</Typography>
                  <Typography
                    variant="body2"
                    className="border-b border-dashed border-gray-400 w-32 text-center"
                  >
                    {signatureInfo.time}
                  </Typography>
                </div>
              </div>
            </Box>
          )}

          {/* ข้อมูลผู้ส่ง */}
          <Box className="my-6 px-4 md:px-6">
            <Typography variant="h6" className="font-bold">
              ข้อมูลผู้ส่ง
            </Typography>
            <div className="grid grid-cols-1 md:grid-cols-[200px_1fr] lg:grid-cols-[200px_420px] gap-x-4 gap-y-4 pt-4 pl-16 text-slate-800 break-words">
              <Typography>จาก :</Typography>
              <Typography>{documentsData.from_whom}</Typography>
              <Typography>วันที่ส่ง :</Typography>
              <Typography>{documentsData.sent_date}
                <span className="text-gray-500 ml-2">
                  โดย{documentsData.username}
                </span>
              </Typography>
              <Typography>รูปแบบการส่ง :</Typography>
              <Typography>{documentsData.format_send}</Typography>
              <Typography>ลงนาม/สั่งการ :</Typography>
              <Typography>{documentsData.signed}</Typography>
            </div>
          </Box>

          {/* ข้อมูลเอกสาร */}
          <Box className="mb-6 px-4 md:px-6">
            <Typography variant="h6" className="font-bold mb-2">
              ข้อมูลเอกสาร
            </Typography>
            <div className="grid grid-cols-1 sm:grid-cols-[200px_1fr] gap-x-4 gap-y-4 pt-4 pl-16 text-slate-800 break-word">
              <Typography>ที่ :</Typography>
              <Typography>{documentsData.document_no}</Typography>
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
                {documentsData.confidentiality_level || "ปกติ"}
              </Typography>
              <Typography>ประเภทเอกสาร :</Typography>
              <Typography>{documentsData.document_type || "ทั่วไป"}</Typography>
              <Typography>วันที่เอกสาร :</Typography>
              <Typography>{documentsData.document_date}</Typography>
              <Typography>เรียน :</Typography>
              <Typography>{documentsData.to_whom}</Typography>
              <Typography>จาก :</Typography>
              <Typography>{documentsData.from_whom}</Typography>
              <Typography>เรื่อง :</Typography>
              <Typography>{documentsData.title}</Typography>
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
              <Typography variant="body1" className="text-slate-860  indent-8">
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
                  ชื่อเอกสาร:{" "}
                  {documentsData.fileName ||
                    documentsData.pdf_url?.split("/").pop() ||
                    "ไม่พบชื่อเอกสาร"}
                </Typography>
              </div>
            </div>
          </Box>

          {/* Footer */}
        </Paper>

        {/* ปุ่มลงนามรับเอกสาร (กึ่งกลาง ล่างกระดาษ) */}
        <Box className="mt-8 flex justify-center pb-6">
          <button
            className={`flex items-center gap-2 px-6 py-3 border-2 border-[#5C1D0D] 
              text-[#5C1D0D] bg-[#fbf9f9] rounded-xl font-medium text-lg 
              shadow-md transition-all 
              ${
                isDisabled
                  ? "opacity-50 cursor-not-allowed"
                  : "hover:bg-[#682727] hover:text-white hover:scale-105"
              } 
              active:scale-95 active:shadow-sm`}
            onClick={handleReceiveDocument}
            disabled={isDisabled}
          >
            <BorderColorIcon />
            ลงนามรับเอกสาร
          </button>
        </Box>
      </div>
    </div>
  );
};

export default DocumentViewer;
