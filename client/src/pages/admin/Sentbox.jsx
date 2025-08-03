import { React, useEffect, useState } from 'react'
import { useNavigate } from "react-router-dom";
import forward from '../../assets/forward.png'
import axios from 'axios';

const Sentbox = () => {
  const navigate = useNavigate();
  const [sentDocs, setSentDocs] = useState([]);

  useEffect(() => {
    const fetchSentDocs = async () => {
      try{
        const response = await axios.get("http://localhost:5000/api/sent/get");
        setSentDocs(response.data);

      }catch(error){
        console.error("เกิดข้อผิดพลาดในการดึงข้อมูล", error);
      }
    };
    fetchSentDocs();   
  }, []);



  return (
    <div className="  flex flex-col docs-center p-8">


      {/* Table */}
      <div className="overflow-x-auto w-full bg-white shadow-md rounded-lg border border-[#8C1730] ">
        <table className="w-full  text-slate-800 table-fixed">
          <thead className=" bg-[#8C1730] text-white text-lg">
            <tr>
              <th scope="col" className="px-3 py-4 w-10">File</th>
              <th scope="col" className="px-3 py-4 w-28">เลขส่ง</th>
              <th scope="col" className="px-3 py-4 w-20">วันที่ส่ง</th>
              <th scope="col" className="px-3 py-4 resize-x overflow-auto w-[300px] min-w-2xs max-w-7xl">เรื่อง</th>
              <th scope="col" className="px-3 py-4 w-[180px]">เรียน</th>
              <th scope="col" className="px-3 py-4 w-[180px]">จาก</th>

            </tr>
          </thead>
          <tbody>
            {sentDocs.map((doc, index) => (
              <tr
                key={index}
                className={`border-b text-base hover:bg-[#e0bfbf] cursor-pointer ${index % 2 === 0 ? "bg-[#f9eaea]" : "bg-white"
                  }`}
                onClick={() => navigate(`/admin/documentSent/${doc.receive_id}`)}
              >
                <td className="px-4 py-3.5 text-center">
                  <img
                    src={forward}
                    alt="sendFile"
                    className="w-6 h-6 mx-auto cursor-pointer"

                  />
                </td>
                <td className="px-4 py-3.5 text-center">{doc.running_number}</td>
                <td className="px-4 py-3.5 text-center">{doc.sent_at}</td>
                <td className="px-4 py-3.5 text-left truncate cursor-pointer">{doc.title}</td>
                <td className="px-4 py-3.5 text-left truncate">{doc.to_whom}</td>
                <td className="px-4 py-3.5 text-left truncate">{doc.from_whom}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
export default Sentbox;