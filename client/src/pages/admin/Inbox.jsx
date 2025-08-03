import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import document1 from "../../assets/document1.png";
import axios from "axios";

function Inbox() {
  const navigate = useNavigate();
  const [detailsDoc, setDetailsDoc] = useState([]);

  //ดึง userId จาก localStorage
  const storedUser = JSON.parse(localStorage.getItem("user"));
  const user_id = storedUser?.userId || null;

  useEffect(() => {
    // ดึงข้อมูลจาก API พร้อมกัน
    let isMounted = true; // ✅ ใช้ flag ป้องกันการ update state ถ้า component ถูก unmount

    axios
      .get("http://localhost:5000/api/documents")
      .then((response) => {
        if (isMounted) {
          console.log("🔥 API Response:", response.data);
          setDetailsDoc(
            Array.isArray(response.data)
              ? response.data
              : response.data.data || []
          );
        }
      })
      .catch((error) => {
        console.error("❌ Error loading documents:", error);
      });

    return () => {
      isMounted = false; // ✅ ยกเลิกการอัปเดต state ถ้า component unmount
    };
  }, []); // ✅ ไม่มี dependency array ทำให้มันรันแค่ครั้งเดียว

  // 📌 ฟังก์ชันสำหรับจองเลขรันเอกสารและนำทางไปหน้าเอกสาร
  const handleReserveAndNavigate = async (document_id) => {
    console.log("📦 กำลังส่ง document_id:", document_id);

    if (!user_id) {
      alert("ไม่พบผู้ใช้งาน กรุณาเข้าสู่ระบบใหม่");
      return;
    }
    try {
      const response = await axios.post(
        "http://localhost:5000/api/documents/running/reserve",
        {
          user_id,
          document_id,
        }
      );

      const { running_number, number_id } = response.data;

      // ✅ เก็บ number_id ลง localStorage เพื่อนำไปใชในหน้า ThirdStepDoc เพื่อบันทึกลง DB
      localStorage.setItem("number_id", number_id);

      // ✅ นำทางไปหน้าเอกสาร พร้อมส่งข้อมูลเลขรันไปด้วย
      navigate(`/admin/document/${document_id}`, {
        state: { running_number, number_id },
      });
    } catch (error) {
      console.error("❌ Error reserving number:", error);
      alert("ไม่สามารถจองเลขรันได้ กรุณาลองใหม่้");
    }
  };

  const unreceiveSaveOrSend = detailsDoc.filter(
    (doc) => doc.status !== "confirmed" && doc.status !== "sent"
  );

  //from date ให้เป็น พ.ศ.
  function formatToBuddhistDate(dateStr) {
    const [day, month, year] = dateStr
      .split("-")
      .map((val) => parseInt(val, 10));
    const buddhistYear = year + 543;
    return `${String(day).padStart(2, "0")}/${String(month).padStart(
      2,
      "0"
    )}/${buddhistYear}`;
  }

  return (
    <div className="flex flex-col docs-center p-8">
      <div className="overflow-x-auto w-full bg-white shadow-md rounded-lg border border-[#8C1730]">
        <table className="w-full text-slate-800 table-fixed">
          <thead className="bg-[#8C1730] text-neutral-100">
            <tr>
              <th className=" py-4 w-16">File</th>
              <th className=" py-4 w-24">เลขรับ</th>
              <th className=" py-4 w-40">ที่</th>
              <th className=" py-4 resize-x overflow-auto w-[200px] min-w-200 max-w-7xl">เรื่อง</th>
              <th className=" py-4 resize-x overflow-auto w-[180px] min-w-180 max-w-2xs">เรียน</th>
              <th className=" py-4 resize-x overflow-auto w-[160px] min-w-160 max-w-2xs">จาก</th>
              <th className=" py- resize-x overflow-auto w-[160px] min-w-160 max-w-2xs">ลงนาม</th>
              <th className=" py-4 w-36">ระดับชั้นความลับ</th>
              <th className=" py-4 w-36">ระดับชั้นความเร็ว</th>
              <th className=" py-4 w-36">วันที่เอกสาร</th>
            </tr>
          </thead>
          <tbody>
            {unreceiveSaveOrSend.length > 0 &&
              unreceiveSaveOrSend.map((doc, index) => (
                <tr
                  key={index}
                  className={`hover:bg-[#e0bfbf] cursor-pointer border-b text-base  ${
                    index % 2 === 0 ? "bg-[#f9eaea]" : "bg-white"
                  }`}
                  onClick={() => handleReserveAndNavigate(doc.document_id)} // ส่ง ID ไปยัง FirstStepDoc
                >
                  <td
                    className="px-4 py-3.5 text-center cursor-pointer"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {doc.pdf_url ? (
                      <a
                        href={doc.pdf_url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <img
                          src={document1}
                          alt="File"
                          className="w-6 h-6 mx-auto"
                        />
                      </a>
                    ) : (
                      <span className="text-gray-400">-</span>
                    )}
                  </td>

                  <td className="px-4 py-3.5 text-center">
                    {doc.running_number}
                  </td>
                  <td className="px-4 py-3.5 text-left truncate">
                    {doc.document_no}
                  </td>
                  <td className="px-4 py-3.5 text-left truncate cursor-pointer">
                    {doc.title}
                  </td>
                  <td className="px-4 py-3.5 text-left truncate">
                    {doc.to_whom}
                  </td>
                  <td className="px-4 py-3.5 text-left truncate">
                    {doc.from_whom}
                  </td>
                  <td className="px-4 py-3.5 text-left truncate">
                    {doc.signed_by}
                  </td>
                  <td className="px-4 py-3.5 text-center">
                    {doc.secret_level || "ปกติ"}
                  </td>
                  <td
                    className={`px-4 py-3.5 text-center ${
                      ["ด่วน", "ด่วนมาก", "ด่วนที่สุด"].includes(doc.fast_level)
                        ? "text-red-600 font-medium"
                        : ""
                    }`}
                  >
                    {doc.fast_level}
                  </td>
                  <td className="px-4 py-3.5 text-center">
                    {formatToBuddhistDate(doc.document_date)}
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Inbox;
