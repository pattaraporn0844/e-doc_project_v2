
// import React, { useEffect, useState } from "react";
// import { FaPen } from "react-icons/fa"; // ใช้ไอคอนปากกา
// import { LiaCameraSolid } from "react-icons/lia";
// import blankpro from "../../assets/blankpro.png";
// import { useNavigate } from "react-router-dom";
// import axios from 'axios';

// const Profile = () => {
//   const [isEditing, setIsEditing] = useState(false);
//   const [name, setName] = useState("");
//   const [branch, setBranch] = useState("");
//   const [position, setPosition] = useState("");
//   const [email, setEmail] = useState("");
//   const [profileImage, setProfileImage] = useState(blankpro);
//   const navigate = useNavigate();

//   useEffect(() => {
//     const token = localStorage.getItem('authToken');

//     if (!token) {
//       alert('กรุณาเข้าสู่ระบบ');
//       navigate('/');
//       return;
//     }

//     axios
//       .get("http://localhost:5000/api/user",{
//         headers: {
//           Authorization: `Bearer ${token}`,
//         },
//       })
//       .then((res) => {
//         const user = res.data;
//         setName(user.username);
//         setEmail(user.email);
//         setBranch(user.branch);
//         setPosition(user.faction_position);
//       })
//       .catch((err) => {
//         console.error('ดึงข้อมูลไม่สำเร็จ', err);
//         alert('Session หมดอายุ กรุณา login ใหม่');
//         navigate("/")
//       });
//   }, []);

//   const handleEdit = () => {
//     setIsEditing(!isEditing);
//   };

//   const handleSave = () => {
//     setIsEditing(false);
//     // นี่สามารถใช้เพื่อบันทึกข้อมูลใหม่ ถ้ามีการเชื่อมกับ backend
//   };

//   const handleImageChange = (e) => {
//     const file = e.target.files[0];
//     if (file) {
//       const imageUrl = URL.createObjectURL(file); // สร้าง URL ของรูปที่เลือก
//       setProfileImage(imageUrl); // อัปเดตรูปโปรไฟล์
//     }
//   };

//   return (
//     <div className="flex items-center justify-center p-8">
//       <div className="w-full max-w-xl p-6 bg-white border border-red-800 rounded-lg shadow-md">
//         <div className="flex flex-col items-center">
//           {/* รูปโปรไฟล์ */}
//           <div className="relative w-40 h-40 mb-4">
//   <img
//     src={profileImage}
//     alt="Profile"
//     className="w-full h-full object-cover object-top rounded-full border-3 border-red-900"
//   />

//   {/* ปุ่มเลือกไฟล์ (ไอคอนกล้อง) */}
//   {isEditing && (
//     <label
//       htmlFor="imageUpload"
//       className="absolute bottom-2 right-2 w-10 h-10 bg-red-800 text-white border-2 border-red-900 flex items-center justify-center rounded-full cursor-pointer"
//     >
//       <LiaCameraSolid className="w-6 h-6" />
//     </label>
//   )}

//   {/* Input สำหรับเลือกไฟล์ */}
//   <input
//     id="imageUpload"
//     type="file"
//     accept="image/*"
//     onChange={handleImageChange}
//     className="hidden"
//   />
// </div>



//           {/* ข้อมูลโปรไฟล์ */}
//           <h2 className="text-2xl font-semibold text-gray-800  text-center w-76">
//             {isEditing ? (
//               <input
//                 type="text"
//                 value={name}
//                 onChange={(e) => setName(e.target.value)}
//                 className="w-full text-2xl text-center font-semibold text-gray-800 border border-gray-300 rounded-sm p-2"
//               />
//             ) : (
//               <span>{name}</span>
//             )}
//           </h2>
//           <p className="text-gray-700 text-center pt-2 w-76">
//             {isEditing ? (
//               <input
//                 type="text"
//                 value={branch}
//                 onChange={(e) => setBranch(e.target.value)}
//                 className="w-full text-center border border-gray-300 rounded-sm p-2"
//               />
//             ) : (
//               <span>{branch}</span>
//             )}
//           </p>

//           {/* ข้อมูลทั่วไป (จัดให้อยู่ใน Grid) */}
//           <div className="w-full my-6 mx-8 grid grid-row-3 gap-4 text-gray-700">
//             <div className="flex flex-col-2 gap-25 justify-between">
//               <span className="font-semibold">Email:</span>
//               {isEditing ? (
//                 <input
//                   type="email"
//                   value={email}
//                   onChange={(e) => setEmail(e.target.value)}
//                   className="w-full border border-gray-300 rounded-sm p-2"
//                 />
//               ) : (
//                 <span >{email}</span>
//               )}
//             </div>
//             <div className="flex flex-col-2 gap-22.5 justify-between">
//               <span className="font-semibold">Branch:</span>
//               {isEditing ? (
//                 <input
//                   type="text"
//                   value={branch}
//                   onChange={(e) => setBranch(e.target.value)}
//                   className="w-full border border-gray-300 rounded-sm p-2"
//                 />
//               ) : (
//                 <span className="text-right">{branch}</span>
//               )}
//             </div>
//             <div className="flex flex-col-2 justify-between">
//               <span className="font-semibold w-50">Faction Position:</span>
//               {isEditing ? (
//                 <input
//                   type="text"
//                   value={position}
//                   onChange={(e) => setPosition(e.target.value)}
//                   className="w-full border border-gray-300 rounded-sm p-2"
//                 />
//               ) : (
//                 <span className="text-center">{position}</span>
//               )}
//             </div>
//           </div>

//           {/* ปุ่มแก้ไขข้อมูล */}
//           <div className="">
//             <button
//               onClick={isEditing ? handleSave : handleEdit}
//               className="px-4 py-2 text-white bg-red-800 rounded-lg hover:bg-red-900"
//             >
//               {isEditing ? "Save Changes" : "Edit Profile"}
//             </button>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default Profile;

import React, { useEffect, useState } from "react";
import { FaPen } from "react-icons/fa";
import { LiaCameraSolid } from "react-icons/lia";
import blankpro from "../../assets/blankpro.png";
import { useNavigate } from "react-router-dom";
import axios from 'axios';

const Profile = () => {
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState("");
  const [branch, setBranch] = useState("");
  const [position, setPosition] = useState("");
  const [email, setEmail] = useState("");
  const [profileImage, setProfileImage] = useState(blankpro);
  const [selectedImageFile, setSelectedImageFile] = useState(null); // ⬅️ เพิ่มเก็บไฟล์
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('authToken');

    if (!token) {
      alert('กรุณาเข้าสู่ระบบ');
      navigate('/');
      return;
    }

    axios
      .get("http://localhost:5000/api/user", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      .then((res) => {
        const user = res.data;
        setName(user.username);
        setEmail(user.email);
        setBranch(user.branch);
        setPosition(user.faction_position);
         if (user.image_path) {
        const imageURL = `http://localhost:5000${user.image_path.replace('/upload', '/uploads')}`;
        setProfileImage(imageURL);
      } else {
        setProfileImage(blankpro);
      }
    })
      .catch((err) => {
        console.error('ดึงข้อมูลไม่สำเร็จ', err);
        alert('Session หมดอายุ กรุณา login ใหม่');
        navigate("/");
      });
  }, []);

  const handleEdit = () => {
    setIsEditing(true);
  };

  const handleSave = async () => {
    const token = localStorage.getItem('authToken');
    if (!token) {
      alert("กรุณาเข้าสู่ระบบ");
      navigate('/');
      return;
    }

    try {
      const formData = new FormData();
      formData.append("username", name);
      formData.append("email", email);
      formData.append("branch", branch);
      formData.append("faction_position", position);
      if (selectedImageFile) {
        formData.append("image", selectedImageFile);
      }

      await axios.put("http://localhost:5000/api/user", formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });

      alert("อัปเดตข้อมูลสำเร็จ");
      setIsEditing(false);
    } catch (error) {
      console.error("เกิดข้อผิดพลาดในการอัปเดตโปรไฟล์", error);
      alert("เกิดข้อผิดพลาดในการอัปเดตโปรไฟล์");
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const imageUrl = URL.createObjectURL(file);
      setProfileImage(imageUrl);
      setSelectedImageFile(file); // ⬅️ บันทึกไฟล์ที่เลือก
    }
  };

  return (
    <div className="flex items-center justify-center p-8">
      <div className="w-full max-w-xl p-6 bg-white border border-red-800 rounded-lg shadow-md">
        <div className="flex flex-col items-center">
          {/* รูปโปรไฟล์ */}
          <div className="relative w-40 h-40 mb-4">
            <img
              src={profileImage}
              alt="Profile"
              className="w-full h-full object-cover object-top rounded-full border-3 border-red-900"
            />

            {isEditing && (
              <label
                htmlFor="imageUpload"
                className="absolute bottom-2 right-2 w-10 h-10 bg-red-800 text-white border-2 border-red-900 flex items-center justify-center rounded-full cursor-pointer"
              >
                <LiaCameraSolid className="w-6 h-6" />
              </label>
            )}
            <input
              id="imageUpload"
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="hidden"
            />
          </div>

          {/* ชื่อ */}
          <h2 className="text-2xl font-semibold text-gray-800 text-center w-76">
            {isEditing ? (
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full text-2xl text-center font-semibold text-gray-800 border border-gray-300 rounded-sm p-2"
              />
            ) : (
              <span>{name}</span>
            )}
          </h2>

          {/* แผนก */}
          <p className="text-gray-700 text-center pt-2 w-76">
            {isEditing ? (
              <input
                type="text"
                value={branch}
                onChange={(e) => setBranch(e.target.value)}
                className="w-full text-center border border-gray-300 rounded-sm p-2"
              />
            ) : (
              <span>{branch}</span>
            )}
          </p>

          {/* ข้อมูลเพิ่มเติม */}
          <div className="w-full my-6 mx-8 grid grid-row-3 gap-4 text-gray-700">
            <div className="flex flex-col-2 gap-25 justify-between">
              <span className="font-semibold">Email:</span>
              {isEditing ? (
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full border border-gray-300 rounded-sm p-2"
                />
              ) : (
                <span>{email}</span>
              )}
            </div>
            <div className="flex flex-col-2 gap-22.5 justify-between">
              <span className="font-semibold">Branch:</span>
              {isEditing ? (
                <input
                  type="text"
                  value={branch}
                  onChange={(e) => setBranch(e.target.value)}
                  className="w-full border border-gray-300 rounded-sm p-2"
                />
              ) : (
                <span>{branch}</span>
              )}
            </div>
            <div className="flex flex-col-2 gap-13.5 justify-between">
              <span className="font-semibold">Department:</span>
              {isEditing ? (
                <input
                  type="text"
                  value={position}
                  onChange={(e) => setPosition(e.target.value)}
                  className="w-full border border-gray-300 rounded-sm p-2"
                />
              ) : (
                <span>{position}</span>
              )}
            </div>
          </div>

          {/* ปุ่ม */}
          <div>
            <button
              onClick={isEditing ? handleSave : handleEdit}
              className="px-4 py-2 text-white bg-red-800 rounded-lg hover:bg-red-900"
            >
              {isEditing ? "Save Changes" : "Edit Profile"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;

