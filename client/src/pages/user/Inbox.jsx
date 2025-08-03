import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import document1 from "../../assets/document1.png";
import axios from "axios";

function Inbox() {
  const navigate = useNavigate();
  const [documents, setDocuments] = useState([]);

  const user = JSON.parse(localStorage.getItem("user"));
  const token = localStorage.getItem("authToken");

  useEffect(() => {
    const fetchDocuments = async () => {
      if (!token || !user) {
        console.error("Missing token or userId");
        return;
      }

      try {
        const res = await axios.get(
          `http://localhost:5000/api/documents/user/${user.userId}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        setDocuments(res.data);
      } catch (error) {
        console.error("Error fetching documents:", error);
      }
    };

    fetchDocuments();
  }, []);

  //update status เป็น view
  // ✅ ฟังก์ชันที่เรียก API mark as viewed
  const markDocumentAsViewed = async (userId, receiveId) => {
    try {
      const res = await axios.patch(
        "http://localhost:5000/api/documents/user/view",
        {
          user_id: userId,
          receive_id: receiveId,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      console.log("✅ อัปเดต view สำเร็จ:", res.data.message);
    } catch (error) {
      console.error("Failed to mark document as viewed:", error);
    }
  };

  return (
    <div className="flex flex-col docs-center p-8">
      {/* Table */}
      <div className="overflow-x-auto w-full bg-white shadow-md rounded-lg border border-[#8C1730]">
        <table
          className="w-full text-slate-800 table-fixed"
          style={{ tableLayout: "fixed" }} // คงขนาดคอลัมน์
        >
          <thead className="bg-[#8C1730] text-white text-lg">
            <tr>
              <th className=" py-4 w-16">File</th>
              <th className=" py-4 w-24">เลขรับ</th>
              <th className=" py-4 w-40">ที่</th>
              <th className=" py-4 resize-x overflow-auto w-[200px] min-w-200 max-w-7xl">เรื่อง</th>
              <th className=" py-4 resize-x overflow-auto w-[180px] min-w-180 max-w-2xs">เรียน</th>
              <th className=" py-4 4 resize-x overflow-auto w-[160px] min-w-160 max-w-2xs">จาก</th>
              <th className=" py-4 resize-x overflow-auto w-28 min-w-28 max-w-2xs">ลงนาม</th>
              <th className=" py-4 w-36">ระดับชั้นความเร็ว</th>
              <th className=" py-4 w-36">วันที่รับ</th>
              <th className=" py-4 w-24">สถานะ</th>
            </tr>
          </thead>
          <tbody>
            {documents.map((doc, index) => (
              <tr
                key={index}
                className={`border-b text-base hover:bg-[#e0bfbf] cursor-pointer ${
                  index % 2 === 0 ? "bg-[#f9eaea]" : "bg-white"
                }`}
                onClick={async () => {
                  await markDocumentAsViewed(user.userId, doc.receive_id);
                  navigate(`/user/document/${doc.receive_id}`);
                }}
              >
                <td className="px-4 py-3.5 text-center">
                  <a
                    href={doc.pdf_url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <img
                      src={document1}
                      alt="File"
                      className="w-6 h-6 mx-auto cursor-pointer hover:opacity-80"
                    />
                  </a>
                </td>
                <td
                  className="px-4 py-3.5 text-center"
                  style={{ maxWidth: "100px" }}
                >
                  {doc.running_number}
                </td>
                <td
                  className="px-4 py-3.5 text-left truncate"
                  style={{ maxWidth: "120px" }}
                >
                  {doc.document_no}
                </td>
                <td className="px-4 py-3.5 text-left truncate cursor-pointer">
                  {doc.title}
                </td>
                <td
                  className="px-4 py-3.5 text-left truncate"
                  style={{ maxWidth: "180px" }}
                >
                  {doc.to_whom}
                </td>
                <td
                  className="px-4 py-3.5 text-left truncate"
                  style={{ maxWidth: "160px" }}
                >
                  {doc.from_whom}
                </td>
                <td className="px-4 py-3.5 text-left truncate">{doc.signed}</td>
                <td
                  className={`px-4 py-2 text-center ${
                    ["ด่วน", "ด่วนมาก", "ด่วนที่สุด"].includes(doc.fast_level)
                      ? "text-red-600 font-medium"
                      : ""
                  }`}
                >
                  {doc.fast_level}
                </td>
                <td className="px-4 py-3.5 text-center">
                  {doc.status === "received" && doc.received_at
                    ? doc.received_at
                    : "-"}
                </td>
                <td className="px-4 py-3.5 text-center">
                  {doc.status === "received" && (
                    <span className="text-black font-bold">รับแล้ว</span>
                  )}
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
