import React, { useState, useEffect } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import CancelRoundedIcon from "@mui/icons-material/CancelRounded";
import { GrAttachment } from "react-icons/gr";
import { MdPersonSearch } from "react-icons/md";
import List from "./List"; // Import Component สำหรับ Modal
import axios from "axios";
import documents from "../../assets/documents.png";
import p from "../../assets/p.png";

const ThirdStepDoc = () => {
  
  const [recipient, setRecipient] = useState(""); // เก็บข้อมูลผู้รับ
  const [isRecipientSelected, setIsRecipientSelected] = useState(false); // ใช้ควบคุมปุ่ม "รับแล้วส่งออก"
  const [showRecipientModal, setShowRecipientModal] = useState(false); // State สำหรับเปิด/ปิด Modal

  const location = useLocation();
  const runningNumber = location.state?.running_number;
  const [documentData, setDocumentData] = useState(null);
  const [sendType, setSendType] = useState("");   // ✅ เพิ่มตัวนี้
  const navigate = useNavigate();
  const { id } = useParams();

  useEffect(() => {
    let doc = location.state?.document || null;

    if (!doc) {
      const storedDocData = localStorage.getItem("documentData");
      if (storedDocData) {
        doc = JSON.parse(storedDocData);
      }
    }

    if (doc) {
      setDocumentData(doc);
      localStorage.setItem("documentData", JSON.stringify(doc)); // ✅ บันทึกค่าล่าสุด
    }
  }, []); // ✅ ไม่ใส่ `[location.state]` เพื่อไม่ให้ค่าถูกโหลดใหม่เมื่อ state เปลี่ยน

  console.log(
    "โหลดกลับ FirstStepDoc:",
    JSON.parse(localStorage.getItem("documentData"))
  );

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  const handleRecipientSelect = () => {
    setShowRecipientModal(true);
  };

  const handleConfirmRecipient = (formattedOutput, sendType) => {

    console.log("📨 formattedOutput:", formattedOutput);
    
    setRecipient(formattedOutput); // ตรงนี้ต้องรับ formattedOutput ที่จัด format แล้วเลย!
    setSendType(sendType);         // 🔸 เพิ่มบรรทัดนี้ เพื่อส่งต่อไปใช้
    setIsRecipientSelected(true);
    setShowRecipientModal(false);
  };

  if (!documentData) {
    return <p>Loading document data...</p>;
  }

  const handleCancel = () => navigate("/admin/inbox");

  const handleBack = () => {
    if (documentData) {
      sessionStorage.setItem("documentData", JSON.stringify(documentData)); // ✅ บันทึกค่าก่อนกลับ
    }
    navigate(`/admin/document/${id}`, {
      state: {
        document: documentData,
        running_number: location.state?.running_number,
      },
    }); // ✅ กลับไปหน้า FirstStepDoc โดยไม่รีเซ็ตค่า
  };
  //แปลงวันที่ก่อนบันทึกลง DB ตามรูปแบบ mySQL YYYY-MM-DD (ค.ศ.)
  const convertDateToMySQL = (thaiDate) => {
    if (!thaiDate || !thaiDate.includes("/")) return thaiDate; //ป้องกัน error

    const [day, month, year] = thaiDate.split("/");
    const fullYear =
      parseInt(year) > 2400 ? parseInt(year) - 543 : parseInt(year); //แปลง พ.ศ เป็น ค.ศ.
    return `${fullYear}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
  };

  //เก็บมาจากหน้า home
  const numberId = localStorage.getItem("number_id");


  //ฟังก์ชันรับแล้วบันทึกเอกสาร
  const handleReceiveAndSave = async () => {
    try {
      const payload = {
        document_id: documentData.document_id,
        category: documentData.category,
        date_in: convertDateToMySQL(documentData.created_at),
        signed: documentData.signed_by,
        title: documentData.title,
        document_type: documentData.documentType, // ✅ แก้ตรงนี้
        fast_level: documentData.fast_level,
        confidentiality_level: documentData.privacyLevel,
        document_date: convertDateToMySQL(documentData.document_date),
        document_no: documentData.document_no,
        to_whom: documentData.to_whom,
        from_whom: documentData.from_whom,
        startedOn: documentData.startedOn,
        finishedOn: documentData.finishedOn,
        document_note: documentData.contented,
        number_id: numberId,
      };

      console.log("✅ Payload ที่จะส่ง:", payload); // ✅ ตรงนี้!

      const response = await axios.post(
        " http://localhost:5000/api/documents/receive",
        payload
      );

      if (response.status === 200) {
        alert("รับเอกสารและบันทึกเรียบร้อย");
        localStorage.removeItem("number_id");
        navigate("/admin/savedbox"); // ✅ ไปที่หน้า savedbox
      }
    } catch (error) {
      console.error("เกิดข้อผิดพลาดในการรับเอกสาร:", error);
      alert("ไม่สามารถบันทึกเอกสารได้ กรุณาตรวจสอบข้อมูลอีกครั้ง");
    }
  };


  //ฟังก์ชั่นสำหรับรับแล้วส่งออก
  const handleReceiveAndSend = async () => {
    try{
      //ดึง user_id ที่เลือกไว้จาก localStorage
      const selectedUserIds = JSON.parse(localStorage.getItem("selected_user_ids"));
      const format_send = sendType; // sendType มาจาก state ที่รับมาจาก modal

      if(!selectedUserIds || selectedUserIds.length === 0 || !format_send)  {
        alert("ไม่พบผู้รับหรือรูปแบบเอกสาร กรุณาเลือกให้ครบ");
        return;
      }

      const payload = {
        document_id:documentData.document_id,
        category: documentData.category,
      date_in: convertDateToMySQL(documentData.created_at),
      signed: documentData.signed_by,
      title: documentData.title,
      document_type: documentData.documentType,
      fast_level: documentData.fast_level,
      confidentiality_level: documentData.privacyLevel,
      document_date: convertDateToMySQL(documentData.document_date),
      document_no: documentData.document_no,
      to_whom: documentData.to_whom,
      from_whom: documentData.from_whom,
      startedOn: documentData.startedOn,
      finishedOn: documentData.finishedOn,
      document_note: documentData.contented,
      number_id: numberId,
      user_id: selectedUserIds,
      format_send: format_send,
      };

      console.log("📦 Payload ที่จะส่ง:", payload);

      const response = await axios.post(
         "http://localhost:5000/api/document/receive-send",
         payload
      );

      if (response.status === 201){
        alert("รับเอกสารและส่งออกเรียบร้อย");
        localStorage.removeItem("numder_id");
        localStorage.removeItem("selected_user_ids");
        navigate("/admin/sentbox");
      }else{
        alert("ไม่สามารถบันทึกข้อมูลได้");
      }
      

    }catch (error) {
    console.error("❌ เกิดข้อผิดพลาดในการรับและส่งเอกสาร:", error);
    alert("ไม่สามารถบันทึกข้อมูลได้ กรุณาตรวจสอบอีกครั้ง");
  }

  }



  return (
    <div className="min-h-screen  flex justify-center items-center p-4">
      <div className=" bg-white shadow-md rounded-lg border border-[#CDA0A0] w-full max-w-5xl p-8">
        {documentData && (
          <div>
            <div className="border border-[#CDA0A0] rounded-lg bg-white p-6">
              {/* Vertical Form Layout */}
              <div className="grid grid-cols-6 gap-4 items-center mb-4">
                <label className="col-span-1 block text-[#5C1D0D] font-medium mb-1">
                  เลขรับ:
                </label>
                <div className="col-span-5">
                  <input
                    type="text"
                    value={runningNumber}
                    readOnly
                    className="w-full px-4 py-2 border border-[#D7CBCB] rounded-lg bg-white text-[#5C1D0D]"
                  />
                </div>
              </div>

              {/* ............ วิเคราะห์ "ลักษณะ" ด้วย AI ............. */}
              <div className="grid grid-cols-6 gap-4 items-center mb-4">
                <label className="col-span-1 block text-[#5C1D0D] font-medium mb-1">
                  หมวดหมู่:
                </label>
                <div className="col-span-5">
                  <input
                    type="category"
                    value={documentData.category}
                    readOnly
                    className="w-full px-4 py-2 border border-[#D7CBCB] rounded-lg bg-white text-[#5C1D0D]"
                  />
                </div>
              </div>


              <div className="grid grid-cols-6 gap-4 items-center mb-4">
                <label className="col-span-1 block text-[#5C1D0D] font-medium mb-1">
                  วันที่เข้า:
                </label>
                <div className="col-span-5">
                  <input
                    type="text"
                    value={documentData.created_at}
                    readOnly
                    className="w-full px-4 py-2 border border-[#D7CBCB] rounded-lg bg-white text-[#5C1D0D]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-6 gap-4 items-center mb-4">
                <label className="col-span-1 block text-[#5C1D0D] font-medium mb-1">
                  ลงนาม/สั่งการ:
                </label>
                <div className="col-span-5">
                  <input
                    type="text"
                    value={documentData.signed_by}
                    readOnly
                    className="w-full px-4 py-2 border border-[#D7CBCB] rounded-lg bg-white text-[#5C1D0D]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-6 gap-4 mb-4">
                <label className="col-span-1 block text-[#5C1D0D] font-medium mb-1">
                  เรื่อง:
                </label>
                <div className="col-span-5">
                  <textarea
                    value={documentData.title}
                    readOnly
                    className="w-full px-4 py-2 border border-[#D7CBCB] rounded-lg bg-white text-[#5C1D0D] resize-none overflow-hidden"
                    rows={1} // You can adjust the number of rows for the height of the textarea
                    ref={(el) => {
                      if (el) {
                        el.style.height = "auto"; // ล้างค่าความสูงก่อน
                        el.style.height = el.scrollHeight + "px"; // ปรับขนาดตามข้อความ
                      }
                    }}
                  />
                </div>
              </div>

              <h2 className="text-lg font-semibold my-6 text-[#5C1D0D]">
                ข้อมูลเอกสาร
              </h2>

              {/* <div className="grid grid-cols-6 gap-4 items-center mb-4">
                <label className="col-span-1 block text-[#5C1D0D] font-medium mb-1">
                  วันที่เข้า:
                </label>
                <div className="col-span-5">
                  <input
                    type="text"
                    value="17/01/2567"
                    readOnly
                    className="w-full px-4 py-2 border border-[#D7CBCB] rounded-lg bg-white text-[#5C1D0D]"
                  />
                </div>
              </div> */}

              <div className="grid grid-cols-6 gap-4 items-center mb-4">
                <label className="col-span-1 block text-[#5C1D0D] font-medium mb-1">
                  ประเภทเอกสาร:
                </label>
                <div className="col-span-5">
                  <input
                    type="text"
                    value={documentData.documentType || "ทั่วไป"}
                    readOnly
                    className="w-full px-4 py-2 border border-[#D7CBCB] rounded-lg bg-white text-[#5C1D0D]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-6 gap-4 items-center mb-4">
                <label className="col-span-1 block text-[#5C1D0D] font-medium mb-1">
                  ระดับชั้นความเร็ว:
                </label>
                <div className="col-span-5">
                  <input
                    type="text"
                    value={documentData.fast_level}
                    readOnly
                    className="w-full px-4 py-2 border border-[#D7CBCB] rounded-lg bg-white text-[#5C1D0D]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-6 gap-4 items-center mb-4">
                <label className="col-span-1 block text-[#5C1D0D] font-medium mb-1">
                  ระดับชั้นความลับ:
                </label>
                <div className="col-span-5">
                  <input
                    type="text"
                    value={documentData.privacyLevel}
                    readOnly
                    className="w-full px-4 py-2 border border-[#D7CBCB] rounded-lg bg-white text-[#5C1D0D]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-6 gap-4 items-center mb-4">
                <label className="col-span-1 block text-[#5C1D0D] font-medium mb-1">
                  วันที่เอกสาร:
                </label>
                <div className="col-span-5">
                  <input
                    type="text"
                    value={documentData.document_date}
                    readOnly
                    className="w-full px-4 py-2 border border-[#D7CBCB] rounded-lg bg-white text-[#5C1D0D]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-6 gap-4 items-center mb-4">
                <label className="col-span-1 block text-[#5C1D0D] font-medium mb-1">
                  เลขหนังสือ:
                </label>
                <div className="col-span-5">
                  <input
                    type="text"
                    value={documentData.document_no}
                    readOnly
                    className="w-full px-4 py-2 border border-[#D7CBCB] rounded-lg bg-white text-[#5C1D0D]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-6 gap-4 items-center mb-4">
                <label className="col-span-1 block text-[#5C1D0D] font-medium mb-1">
                  เรียน:
                </label>
                <div className="col-span-5">
                  <textarea
                    value={documentData.to_whom}
                    readOnly
                    className="w-full px-4 py-2 border border-[#D7CBCB] rounded-lg bg-white text-[#5C1D0D] resize-none overflow-hidden"
                    rows={1} // You can adjust the number of rows for the height of the textarea
                    ref={(el) => {
                      if (el) {
                        el.style.height = "auto"; // ล้างค่าความสูงก่อน
                        el.style.height = el.scrollHeight + "px"; // ปรับขนาดตามข้อความ
                      }
                    }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-6 gap-4 mb-4">
                <label className="col-span-1 block text-[#5C1D0D] font-medium mb-1">
                  จาก:
                </label>
                <div className="col-span-5">
                  <textarea
                    value={documentData.from_whom}
                    readOnly
                    className="w-full px-4 py-2 border border-[#D7CBCB] rounded-lg bg-white text-[#5C1D0D] resize-none overflow-hidden"
                    rows={1} // You can adjust the number of rows for the height of the textarea
                    ref={(el) => {
                      if (el) {
                        el.style.height = "auto"; // ล้างค่าความสูงก่อน
                        el.style.height = el.scrollHeight + "px"; // ปรับขนาดตามข้อความ
                      }
                    }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-6 gap-4 items-center mb-4">
                <label className="col-span-1 block text-[#5C1D0D] font-medium mb-1">
                  ระยะเวลาดำเนินเอกสาร:
                </label>
                <div className="col-span-5">
                  <div className="flex items-center gap-4">
                    <input
                      type="text"
                      value={documentData.startedOn || "ไม่ระบุ"}
                      readOnly
                      className="w-full px-4 py-2 border border-[#D7CBCB] rounded-lg bg-white text-[#5C1D0D]"
                    />

                    <span>ถึง</span>

                    <input
                      type="text"
                      value={documentData.finishedOn || "ไม่ระบุ"}
                      readOnly
                      className="w-full px-4 py-2 border border-[#D7CBCB] rounded-lg bg-white text-[#5C1D0D]"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-6 gap-4 mb-4">
                {/* ข้อความแนบท้าย */}
                <label className="col-span-1 block text-[#5C1D0D] font-medium mb-1">
                  ข้อความแนบท้าย:
                </label>
                <div className="col-span-5">
                  <textarea
                    value={documentData.contented}
                    readOnly
                    className="w-full px-4 py-2 border border-[#D7CBCB] rounded-lg bg-white text-[#5C1D0D] resize-none overflow-hidden"
                    rows={1} // You can adjust the number of rows for the height of the textarea
                    ref={(el) => {
                      if (el) {
                        //el.style.height = "auto"; // ล้างค่าความสูงก่อน
                        el.style.height = el.scrollHeight + "px"; // ปรับขนาดตามข้อความ
                      }
                    }}
                  />
                </div>
              </div>

              <div className="mb-4 grid grid-cols-6 gap-4 items-start">
                <div className="col-span-1 flex items-center">
                  <label className="text-[#5C1D0D] font-medium mr-2">
                    ส่งถึง
                  </label>
                  <button
                    type="button"
                    onClick={handleRecipientSelect}
                    className="p-2 rounded-lg hover:bg-[#D7CBCB]"
                  >
                    <MdPersonSearch className="text-[#5C1D0D] text-xl" />
                  </button>
                </div>
                <textarea
                  value={recipient}
                  readOnly
                  className="col-span-5 px-4 py-2 border border-[#D7CBCB] rounded-lg bg-white text-[#5C1D0D]"
                  style={{
                    width: "100%",
                    minHeight: "140px",
                    whiteSpace: "pre-wrap", // ให้ขึ้นบรรทัดใหม่ตาม \n
                    resize: "none", // ป้องกันการลากขยาย
                  }}
                />
              </div>
                 <div className="flex flex-col items-center justify-center">
                             {documentData.pdf_url && (
                               <div className="mt-4 text-center flex flex-col items-center justify-center">
                                 <a
                                   href={documentData.pdf_url}
                                   target="_blank"
                                   rel="noopener noreferrer"
                                 >
                                   <img
                                     src={p}
                                     alt="เอกสารแนบ"
                                     className="w-24 h-24 cursor-pointer mt-2"
                                   />
                                 </a>
                                 <label className="text-[#682727] font-medium ">
                                   {documentData.pdf_url.split("/").pop()}
                                 </label>
                               </div>
                             )}
                           </div>
             
            </div>

            {/* ปุ่มการทำงาน */}
            <div className="flex  justify-between pt-4">
              <div className="flex space-x-4">
                <button
                  onClick={handleCancel}
                  type="button"
                  className="px-10 py-2 bg-[#fbf9f9] text-[#5C1D0D] border border-[#5C1D0D] rounded-lg hover:text-[#fffefe] hover:bg-[#682727]"
                >
                  ยกเลิก
                </button>
                <button
                  onClick={handleBack}
                  className="px-10 py-2 bg-[#fbf9f9] text-[#5C1D0D] border border-[#5C1D0D] rounded-lg hover:text-[#fffefe] hover:bg-[#682727]"
                >
                  ย้อนกลับ
                </button>
              </div>

              <div className="flex space-x-4">
                {/* ปุ่ม "รับแล้วบันทึก" */}
                <button
                  onClick={handleReceiveAndSave}
                  className="px-4 py-2 bg-[#fbf9f9] text-[#5C1D0D] border border-[#5C1D0D] rounded-lg hover:text-[#fffefe] hover:bg-[#682727]"
                >
                  รับแล้วบันทึก
                </button>

                {/* ปุ่ม "รับแล้วส่งออก" */}
                <button
                  type="button"
                 onClick= {handleReceiveAndSend} // ✅ เพิ่มตรงนี้
                  className={`px-4 py-2 border border-[#5C1D0D] rounded-lg ${
                    isRecipientSelected
                      ? "bg-[#fbf9f9] text-[#5C1D0D] hover:text-[#fffefe] hover:bg-[#682727]"
                      : "bg-gray-300 text-gray-500 cursor-not-allowed"
                  }`}
                  disabled={!isRecipientSelected} // ปุ่มถูกปิดใช้งานหากยังไม่เลือก "ส่งถึง"
                >
                  รับแล้วส่งออก
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal   bg-black/50*/}
        {showRecipientModal && (
          <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-50">
            <div className="bg-white  backdrop-blur-md rounded-lg shadow-lg w-full max-w-xl p-8 relative">
              <List
                onClose={() => setShowRecipientModal(false)} // ปิด Modal
                onConfirm={handleConfirmRecipient} // ส่งค่ากลับ
                title={documentData?.title} 
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ThirdStepDoc;
