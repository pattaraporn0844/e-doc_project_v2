// เพิ่มข้อความ AI แนะนำกลุ่ม
import React, { useEffect, useState, useMemo } from "react";
import { PiAddressBookFill } from "react-icons/pi";
import { AiOutlineSearch } from "react-icons/ai";
import axios from "axios";

const List = ({ onClose, onConfirm, title, mode = "defer", receive_id,  }) => {
  const [selectedRecipients, setSelectedRecipients] = useState([]);
  const [sendType, setSendType] = useState("");
  const [openGroups, setOpenGroups] = useState({});
  const [searchQuery, setSearchQuery] = useState("");
  const [groupsData, setGroupsData] = useState([]);

  //...เพิ่ม....
  const [aiResult, setAIResult] = useState(null); // ✅ เก็บผล AI
  const [isAnalyzing, setIsAnalyzing] = useState(false); // ✅ เช็กสถานะกำลังวิเคราะห์

  // ดึงข้อมูลกลุ่มจาก backend
  useEffect(() => {
    const fetchGroups = async () => {
      try {
        const response = await axios.get("http://localhost:5000/api/contact/get-group");
        setGroupsData(response.data);
      } catch (error) {
        console.error("เกิดข้อผิดพลาดในการดึงข้อมูลกลุ่ม :", error);
      }
    };
    fetchGroups();
  }, []);

  //...
  // ✅ ใช้ useMemo เพื่อไม่ให้ groupList เปลี่ยนทุกครั้งที่ render
  const groupList = useMemo(() => {
    return groupsData.map((group) => ({
      group: group.name,
      members: group.members.map((m) => m.username),
    }));
  }, [groupsData]);

  useEffect(() => {
    const fetchAIAnalysis = async () => {
      const retryDelay = 29000;
      if (aiResult || isAnalyzing) return;

      setIsAnalyzing(true);
      try {
        console.log("กำลังส่งคำขอไปยัง API...");
        const response = await axios.post("http://localhost:5000/api/analyze", {
          title,
          groups: groupList.map((g) => g.group),
        });

        console.log("🧠 AI วิเคราะห์ผล:", response.data);
        const { group: aiGroup, sendType: aiSendType } = response.data.result;
        setAIResult(response.data.result);

        const group = groupList.find((g) => g.group === aiGroup);
        if (group) {
          const members = group.members.map((m) => `${aiGroup} > ${m}`);
          setSelectedRecipients([aiGroup, ...members]);
        }

        if (aiSendType) {
          setSendType(aiSendType);
        }
      } catch (err) {
        if (err.response?.status === 429) {
          console.error("เกินขีดจำกัดการร้องขอ, จะลองใหม่ใน 29 วินาที");
          setTimeout(fetchAIAnalysis, retryDelay);
        } else {
          console.error("AI วิเคราะห์ผิดพลาด:", err);
        }
      } finally {
        setIsAnalyzing(false);
      }
    };

    if (title && groupsData.length > 0 && !aiResult) {
      fetchAIAnalysis();
    }
  }, [title, groupsData, aiResult]);

  useEffect(() => {
    // ✅ ถ้ามีการเปลี่ยน title หรือ groupList ล้างผล AI
    setAIResult(null);
  }, [title, groupList]);

  const toggleGroup = (group) => {
    setOpenGroups((prev) => ({
      ...prev,
      [group]: !prev[group],
    }));
  };

  const handleSelection = (type, value, groupName) => {
    let newSelection = [...selectedRecipients];

    if (type === "group") {
      const group = groupList.find((g) => g.group === value);
      if (!group) return;

      const allMembers = group.members.map((m) => `${value} > ${m}`);

      if (newSelection.includes(value)) {
        newSelection = newSelection.filter(
          (item) => item !== value && !allMembers.includes(item)
        );
      } else {
        newSelection.push(value, ...allMembers);
      }
    } else if (type === "member") {
      const key = `${groupName} > ${value}`;
      if (newSelection.includes(key)) {
        newSelection = newSelection.filter((item) => item !== key);
      } else {
        newSelection.push(key);
      }
    }

    setSelectedRecipients(newSelection);
  };

  const handleSendTypeChange = (e) => {
    setSendType(e.target.value);
  };

  const handleConfirm = () => {
    if (selectedRecipients.length > 0 && sendType) {
      const groupedRecipients = {};
      const selectedUserIds = new Set();
  
      selectedRecipients.forEach((item) => {
        const parts = item.split(" > ");
        if (parts.length === 2) {
          const [groupName, memberName] = parts;
  
          const group = groupsData.find((g) => g.name === groupName);
          const member = group?.members.find((m) => m.username === memberName);
  
          if (member?.user_id) {
            selectedUserIds.add(member.user_id);
          }
  
          if (!groupedRecipients[groupName]) {
            groupedRecipients[groupName] = [];
          }
          groupedRecipients[groupName].push(memberName);
        }
      });
  
      const userIdArray = [...selectedUserIds];
  
      // เก็บ user_id ลง localStorage ให้ ThirdStepDoc ใช้ (เฉพาะกรณี defer)
      localStorage.setItem("selected_user_ids", JSON.stringify(userIdArray));
      console.log("📦 user_id ที่เก็บใน localStorage:", userIdArray);
  
      let formattedOutput = `${sendType}:\n`;
      Object.entries(groupedRecipients).forEach(([group, members]) => {
        formattedOutput += `• ${group}: ${members.join(", ")}\n`;
      });
      console.log("📍 mode ที่ได้รับ:", mode); // ดูว่าได้ค่าอะไร
      if (mode === "immediate") {
        // ✅ POST ทันที
        if (!receive_id) {
          alert("ไม่พบ receive_id");
          return;
        }
        const confirmMessage = `${formattedOutput.trim()}\n\nคุณต้องการส่งเอกสารหรือไม่?`;
        const confirmed = window.confirm(confirmMessage);
      
        if (!confirmed) return; // ถ้าผู้ใช้กด "ยกเลิก"
      
        const payload = {
          receive_id,
          user_id: userIdArray,
          format_send: sendType,
        };
  
        axios.post("http://localhost:5000/api/sent", payload)
          .then((res) => {
            console.log("✅ ส่งเอกสารสำเร็จ:", res.data);
            alert("ส่งเอกสารสำเร็จ");
            localStorage.removeItem("selected_user_ids");
            onClose(); // ปิด Modal
            onConfirm(formattedOutput.trim(), sendType); // ✅ เพิ่มตรงนี้
          })
          .catch((error) => {
            console.error("❌ เกิดข้อผิดพลาดในการส่งเอกสาร:", error);
            alert("เกิดข้อผิดพลาดในการส่งเอกสาร");
          });
  
      } else {
        // ✅ กรณี mode defer: ไม่ส่งทันที ส่งข้อมูลกลับผ่าน onConfirm
        onConfirm(formattedOutput.trim(), sendType);
      }
  
    } else {
      alert("กรุณาเลือกผู้รับและรูปแบบการส่ง");
    }
  };
  
  
  

  const filteredData = groupList
    .map((group) => ({
      ...group,
      members: group.members.filter((member) =>
        member.toLowerCase().includes(searchQuery.toLowerCase())
      ),
    }))
    .filter(
      (group) =>
        group.group.toLowerCase().includes(searchQuery.toLowerCase()) ||
        group.members.length > 0
    );
    console.log("AI Result:", aiResult);

  return (
    <div>
      <div className="flex items-center justify-between pb-4 mb-4 border-b-2 border-[#c097a1]">
        <div className="flex items-center">
          <PiAddressBookFill className="text-black text-2xl mr-2" />
          <h1 className="text-2xl font-bold text-black">สมุดรายชื่อทั้งหมด</h1>
        </div>
        <div className="flex items-center border border-[#900] rounded-full px-1 py-1">
          <AiOutlineSearch className="text-[#0f0e0e] ml-2" />
          <input
            type="text"
            placeholder="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="bg-transparent outline-none text-[#171616] placeholder-[#0b0b0b] px-2"
          />
        </div>
      </div>

      <form>
        <div className="p-6 border border-red-800 rounded-sm h-[50vh] overflow-y-auto">
          {filteredData.map((group, index) => (
            <div key={index} className="mb-4 border-b-2 border-[#dea9b5] rounded-b-sm">
              <label className="flex items-center font-semibold text-gray-800">
                <input
                  type="checkbox"
                  checked={selectedRecipients.includes(group.group)}
                  onChange={() => handleSelection("group", group.group)}
                  className="mr-2 accent-red-700"
                />
                {group.group}
                {/* AI แนะนำกลุ่ม */}
                {aiResult?.group === group.group && (
                  <span className="text-xs text-indigo-500 ml-2">🤖✨ แนะนำโดย AI</span>
                )}
                <button
                  type="button"
                  onClick={() => toggleGroup(group.group)}
                  className="ml-2 text-slate-800 text-[10px]"
                >
                  {openGroups[group.group] ? "▼" : "▶"}
                </button>
              </label>

              {openGroups[group.group] && (
                <div className="ml-6">
                  {group.members.map((member, idx) => (
                <label key={idx} className="flex items-center">
                  <input
                    type="checkbox"
                    checked={selectedRecipients.includes(`${group.group} > ${member}`)}
                    onChange={() => handleSelection("member", member, group.group)}
                    className="mr-2 accent-red-700"
                  />
                  {member}
                </label>
              ))}

                </div>
              )}
            </div>
          ))}
        </div>

        <div className="my-4">
          <label className="block text-gray-800">รูปแบบการส่ง:</label>
          <select
            value={sendType}
            onChange={handleSendTypeChange}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg mt-2 text-gray-800"
          >
            <option value="">-- กรุณาเลือกรูปแบบการส่ง --</option>
            <option value="ส่งออก">ส่งออก</option>
            <option value="เวียน">เวียน</option>
          </select>
        </div>

        <div className="flex justify-between mt-6">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-white text-[#682727] border border-[#682727] rounded-lg hover:bg-[#682727] hover:text-white"
          >
            ยกเลิก
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            className="px-4 py-2 bg-red-900 text-white rounded-lg hover:bg-[#682727]"
          >
            ยืนยัน
          </button>
        </div>
      </form>
    </div>
  );
};

export default List;







