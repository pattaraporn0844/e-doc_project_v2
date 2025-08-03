import { React, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { GiPolarStar } from "react-icons/gi";
import axios from "axios";

const Home = () => {
  const navigate = useNavigate();
  const [documents, setDocuments] = useState([]);
  const user = JSON.parse(localStorage.getItem("user"));
  const token = localStorage.getItem("authToken");

  // ✅ ฟังก์ชันที่เรียก API mark as viewed
  const markDocumentAsViewed = async (userId, receiveId) => {
    try{
      const res = await axios.patch(
         "http://localhost:5000/api/documents/user/view",
         {
          user_id: userId,
          receive_id: receiveId,
         },
         {
          headers: {
            Authorization:  `Bearer ${token}`,
          },
         }

      );
       console.log("✅ อัปเดต view สำเร็จ:", res.data.message);
    }catch (error){
      console.error("Failed to mark document as viewed:", error);
    }
  };

  useEffect(() => {
    const fetchUserDocuments = async () => {
      if (!user || !token) {
        navigate("/login");
        return;
      }

      try {
        const res = await axios.get(` http://localhost:5000/api/documents/user/home/${user.userId}`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        setDocuments(res.data);

      }catch(error) {
        console.error("Error loading documents:", error);
      }
    };

    fetchUserDocuments();
  }, []);

  return (
    <div className=" p-8">
      <div className="w-full max-w-7xl mx-auto p-4 border border-[#8C1730] rounded-lg shadow-lg bg-white">
        <div className="text-3xl font-bold italic text-gray-700 mb-4 flex items-center">
          <span>New Document</span>
          <GiPolarStar className="text-red-800  h-5" />
        </div>

        {/* Header Section */}
        <div className="flex items-center mb-4 border-b-2 border-[#CDA0A0]">
          <div className="bg-[#CDA0A0] text-black text-lg font-semibold px-4 py-2 rounded-t-lg rounded-br-md">
            รายการเอกสารใหม่ ( {documents.length} ฉบับ )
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
              {documents.map((doc, index) => (
                <tr
                  key={index}
                  className="text-base border-b border-gray-200 hover:bg-gray-100 "
                >
                  <td className="py-3 px-6 text-blue-700">
                    {doc.sent_date} {doc.sent_time}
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
                     onClick={async () => {
                      await markDocumentAsViewed(user.userId, doc.receive_id);
                      navigate(`/user/document/${doc.receive_id}`);
                    }}
                    className="py-3 px-4 text-blue-700 hover:underline cursor-pointer"
                  >
                    {doc.title}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Home;
