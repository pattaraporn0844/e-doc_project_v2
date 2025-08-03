import { React, useEffect, useState } from 'react'
import { useNavigate } from "react-router-dom";
import folder from "../../assets/folder.png";
import axios from 'axios'

const Savedbox = () => {
  const navigate = useNavigate();
  const [savedDocs, setSavedDocs] = useState([]);

  useEffect(() => {
    const fetchSaveDocs = async () => {
      try{
        const response = await axios.get("http://localhost:5000/api/documents/receive/get");
        setSavedDocs(response.data);

      }catch(error){
        console.error("เกิดข้อผิดพลาดในการดึงข้อมูล", error);
      }
    };
    fetchSaveDocs();   
  }, []);



  return (
    <div className="min-h-screen flex flex-col items-center p-8">


      {/* Table */}
      <div className="overflow-x-auto w-full bg-white shadow-md rounded-lg border border-[#8C1730] ">
        <table className="w-full  text-slate-800 table-fixed">
          <thead className=" bg-[#8C1730] text-white text-lg">
            <tr>
              <th scope="col" className="px-3 py-4 w-10">File</th>
              <th scope="col" className="px-3 py-4 w-28">เลขรับ</th>
              <th scope="col" className="px-3 py-4 w-20">วันที่รับ</th>
              <th scope="col" className="px-3 py-4 resize-x overflow-auto w-[300px] min-w-2xs max-w-7xl">เรื่อง</th>
              <th scope="col" className="px-3 py-4 w-[180px]">เรียน</th>
              <th scope="col" className="px-3 py-4 w-[180px]">จาก</th>

            </tr>
          </thead>
          <tbody>
            {savedDocs.map((item, index) => (
              <tr
                key={index}
                className={`border-b hover:bg-[#CDA0A0] cursor-pointer ${index % 2 === 0 ? "bg-[#f7efef]" : "bg-white"
                  }`}
                  onClick={() => navigate(`/admin/documentSaved/${item.receive_id}`)}
              >
                <td className="px-4 py-3.5 text-center cursor-pointer">
                  <img
                    src={folder}
                    alt="File"
                    className="w-6 h-6 mx-auto"
                  />
                </td>
                <td className="px-4 py-3.5 text-center">{item.running_number}</td>
                <td className="px-4 py-3.5 text-center ">{item.receive_date}</td>
                <td className="px-4 py-3.5 text-left truncate">{item.title}</td>
                <td className="px-4 py-3.5 text-left truncate">{item.to_whom}</td>
                <td className="px-4 py-3.5 text-left truncate">{item.from_whom}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
export default Savedbox;








