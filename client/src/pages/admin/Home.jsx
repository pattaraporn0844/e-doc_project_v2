import { React, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { GiPolarStar } from "react-icons/gi";
import axios from "axios";

const Home = () => {
  const navigate = useNavigate();
  const [documents, setDocuments] = useState([]);

  // 👤 ดึง userId จาก localStorage
  const storedUser = JSON.parse(localStorage.getItem("user"));
  const user_id = storedUser?.userId || null;

  useEffect(() => {
    let isMounted = true;

    axios
      .get("http://localhost:5000/api/documents")
      .then((response) => {
        if (isMounted) {
          console.log("🔥 API Response:", response.data);
          setDocuments(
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
      isMounted = false;
    };
  }, []);

  // 📌 ฟังก์ชันสำหรับจองเลขรันเอกสารและนำทางไปหน้าเอกสาร
  const handleReserveAndNavigate = async (document_id) => {
    console.log("📦 กำลังส่ง document_id:", document_id);

    if (!user_id) {
      alert("ไม่พบข้อมูลผู้ใช้งาน กรุณาเข้าสู่ระบบใหม่");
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
      alert("ไม่สามารถจองเลขรันได้ กรุณาลองใหม่");
    }
  };

  //กรองเฉพาะเอกสารที่ยังไม่ถูกจองเลข
  const unreservedDocument = documents.filter((doc) => !doc.status);

  return (
    <div className="p-8">
      <div className="w-full max-w-7xl mx-auto p-4 border border-[#8C1730] rounded-lg shadow-lg bg-white">
        <div className="text-3xl font-bold italic text-gray-700 mb-4 flex items-center">
          <span>New Document</span>
          <GiPolarStar className="text-red-800 h-5" />
        </div>

        {/* Header Section */}
        <div className="flex items-center mb-4 border-b-2 border-[#CDA0A0]">
          <div className="bg-[#CDA0A0] text-black text-lg font-semibold px-4 py-2 rounded-t-lg rounded-br-md">
            รายการเอกสารใหม่ ( {unreservedDocument.length} ฉบับ)
          </div>
        </div>

        {/* Table Section */}
        <div className="overflow-x-auto">
          <table className="w-full border-collapse mt-4">
            <thead>
              <tr className="border-b border-gray-300 text-gray-600">
                <th className="py-3 px-4 text-lg">วัน/เวลา</th>
                <th className="py-3 px-4 text-lg">ความเร็ว</th>
                <th className="py-3 px-4 text-lg">เรื่อง</th>
              </tr>
            </thead>
            <tbody>
              {unreservedDocument.length > 0 ? (
                unreservedDocument.map((doc, index) => (
                  <tr
                    key={index}
                    className="text-base border-b border-gray-200 hover:bg-gray-100"
                  >
                    <td className="py-3 px-6 text-blue-700">
                      {doc.created_at}
                    </td>
                    <td
                      className={`py-3 px-4 text-center ${
                        ["ด่วน", "ด่วนมาก", "ด่วนที่สุด"].includes(
                          doc.fast_level
                        )
                          ? "text-red-600 font-medium"
                          : "text-blue-700"
                      }`}
                    >
                      {doc.fast_level}
                    </td>
                    <td
                      onClick={() => handleReserveAndNavigate(doc.document_id)}
                      className="py-3 px-4 text-blue-700 hover:underline cursor-pointer"
                    >
                      {doc.title}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="3" className="text-center py-4 text-gray-500">
                    ไม่มีข้อมูล
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Home;
