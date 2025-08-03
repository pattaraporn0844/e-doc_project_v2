// import React, { useState } from "react";
// import "lineicons/dist/lineicons.css";
// import axios from "axios"; //ใช้ Axios ในการส่งคำขอ
// import { useNavigate } from "react-router-dom";

// function Registerlogin() {
//   const [isRegister, setIsRegister] = useState(false);//จัดการสถานะ Register/Login
//   const navigate = useNavigate();// ใช้ navigate สำหรับเปลี่ยนหน้า
//   //เก็บค่าเมื่อผู้ใช้ทำการเปลี่ยนแปลงข้อมูลใน from
//   const [formData, setFormData] = useState({
//     name: "",
//     email: "",
//     branch: "",
//     factionPosition: "",
//     password: "",
//     username: "",
//   });

//   //ฟังก์ชันสำหรับจัดการการเปลี่ยนแปลงข้อมูลในฟอร์ม
//   const handleChange = (e) => {
//     setFormData({
//       ...formData, // คัดลอกค่าปัจจุบันใน formData
//       [e.target.name]: e.target.value, // อัปเดตฟิลด์ที่มีชื่อเดียวกับ e.target.name
//     });
//   };

//   //ฟังก์ชันสำหรับการจัดการ submit ฟอร์ม Register
//   const handleRegister = async (e) => {
//     e.preventDefault();// ป้องกันการรีเฟรชหน้า
//     try {
//       const response = await axios.post("http://localhost:5000/api/register", {
//         username: formData.username, // แมปชื่อฟิลด์ให้ตรงกับ Back-End
//         email: formData.email,
//         branch: formData.branch,
//         faction_position: formData.factionPosition,
//         password: formData.password,
//       });

//       //เมื่อทำการลงทะเบียนเสร็จ
//       alert(response.data.message); //แจ้งข้อความที่ได้รับจาก Back end
//       //เปลี่ยนไปที่ฟอร์ม Login อัตโนมัติ
//       setIsRegister(false);

//       console.log(response);
      

//     } catch (error) {
//       console.error(error.response.data.message || "Error occurred");
//       alert(error.response.data.message || "Registration failed");
//     }
//   };

//   //ฟังก์ชันสำหรับการจัดการ submit ฟอร์ม Login
//   const handleLogin = async (e) => {
//     e.preventDefault();
//     try{
//       const response = await axios.post("http://localhost:5000/api/login",{
//         username: formData.username,// แมปชื่อฟิลด์ให้ตรงกับ Back-End
//         password: formData.password,
//       });
//       alert(response.data.message); //แจ้งข้อความเมื่อ Login สำเร็จ
//       localStorage.setItem("token", response.data.token); //เก็บ Token

//       //เด้งไปหน้า Home
//       navigate("/home");
      
      

//     }catch(error){
//       console.error(error.response.data.message || "Error occurred");
//       alert(error.response.data.message || "Login failed");
//     }

//   };



//   return (
//     <div className="flex items-center justify-center h-screen bg-rose-100 font-sans overflow-hidden">
//       <div
//         className={`relative w-[768px] max-w-full min-h-[500px] bg-white rounded-3xl shadow-2xl overflow-hidden transition-all duration-500 ${
//           isRegister ? "right-panel-active" : ""
//         }`}
//       >
//         {/* Register Form */}
//         <div
//           className={`absolute top-0 left-0 w-1/2 h-full flex flex-col items-center justify-center bg-white px-12 text-center transition-all duration-500 ${
//             isRegister ? "translate-x-full opacity-100 z-50" : "opacity-0 z-10"
//           }`}
//         >
//           <form className="w-full" onSubmit={handleRegister} >
//             <h1 className="text-2xl font-bold mb-5">Register</h1>
//             <input
//               type="text"
//               name="username" //เพิ่ม name เพื่อผูกกับ state
//               placeholder="Username"
//               value={formData.username} //ผูกค่ากับ State
//               onChange={handleChange}// เรียกฟังก์ชัน handleChange เมื่อมีการเปลี่ยนแปลง
//               className="w-full bg-gray-100 rounded-lg py-3 px-4 mb-3"
//             />
//             <input
//               type="email"
//               name="email"
//               placeholder="Email"
//               value={formData.email}
//               onChange={handleChange}
//               className="w-full bg-gray-100 rounded-lg py-3 px-4 mb-3"
//             />
//             <select 
//             name="branch"
//             value={formData.branch}
//             onChange={handleChange}
//             className="w-full bg-gray-100 rounded-lg py-3 px-4 mb-3">
//               <option value="" disabled selected>
//                 {" "}
//                 Branch
//               </option>
//               <option value="Computer Engineering">Computer Engineering</option>
//               <option value="branch2">
//                 Intelligent Innovative Engineering
//               </option>
//               <option value="branch3">Materials Engineering</option>
//               <option value="branch4">Environmental Engineering</option>
//               <option value="branch1">Industrial Engineering</option>
//               <option value="branch2">Chemical Engineering</option>
//               <option value="branch3">Mechanical Engineering</option>
//               <option value="branch4">Civil Engineering</option>
//               <option value="branch4">Electrical Engineering</option>
//             </select>
//             <input
//               type="text"
//               name="factionPosition"
//               placeholder="Faction Position"
//               value={formData.factionPosition}
//               onChange={handleChange}
//               className="w-full bg-gray-100 rounded-lg py-3 px-4 mb-3"
//             />
//             <input
//               type="password"
//               name="password"
//               placeholder="Password"
//               value={formData.password}
//               onChange={handleChange}
//               className="w-full bg-gray-100 rounded-lg py-3 px-4 mb-3"
//             />
//             <button 
//             type='submit'
//             className="bg-rose-400 text-white font-bold py-2 px-6 rounded-full mt-3">
//               Register
//             </button>
//           </form>
//         </div>

//         {/* Login Form */}
//         <div
//           className={`absolute top-0 left-0 w-1/2 h-full flex flex-col items-center justify-center bg-white px-12 text-center transition-all duration-500 ${
//             isRegister ? "opacity-0 z-10" : "opacity-100 z-50"
//           }`}
//         >
//           <form className="w-full" onSubmit={handleLogin}>
//             <h1 className="text-2xl font-bold mb-10">Login here</h1>
//             <input
//               type="text"
//               name="username"
//               placeholder="Username"
//               value={formData.username}
//               onChange={handleChange}
//               className="w-full bg-gray-100 rounded-lg py-3 px-4 mb-3"
//             />
//             <input
//               type="password"
//               name="password"
//               placeholder="Password"
//               value={formData.password}
//               onChange={handleChange}
//               className="w-full bg-gray-100 rounded-lg py-3 px-4 mb-3"
//             />
//             <div className="flex items-center justify-between w-full mt-3">
//               <label className="flex items-center text-sm">
//                 <input type="checkbox" className="accent-gray-700 mr-2" />
//                 Remember me
//               </label>
//               <a href="#" className="text-sm text-gray-600 hover:text-rose-400">
//                 Forgot Password?
//               </a>
//             </div>
//             <button 
//             type="submit"
//             className="bg-rose-400 text-white font-bold py-2 px-6 rounded-full mt-3">
//               Login
//             </button>
//           </form>
//         </div>

//         {/* Overlay */}
//         <div
//           className={`absolute top-0 left-1/2 w-1/2 h-full overflow-hidden bg-cover bg-center bg-[url('./Team.gif')] flex items-center justify-center transition-transform duration-500 ${
//             isRegister ? "-translate-x-full" : "translate-x-0"
//           }`}
//         >
//           <div className="absolute inset-0 bg-red-700/35 from-rose-200/70 to-rose-100/50"></div>
//           <div className="relative w-1/2 text-white text-center px-6">
//             {isRegister ? (
//               <div>
//                 <h1 className="text-4xl font-bold mb-10">Hello Everyone</h1>
//                 <p className="mt-4 inline-flex">
//                   If you have an account, click here to login.
//                 </p>
//                 <button
//                   onClick={() => setIsRegister(false)}
//                   className="bg-transparent border border-white text-white font-bold py-2 px-6 rounded-full mt-4"
//                 >
//                   <i className="lni lni-arrow-left mr-2"></i>Login
//                 </button>
//               </div>
//             ) : (
//               <div>
//                 <h1 className="text-4xl font-bold whitespace-nowrap">
//                   Start E-DOC <br /> now
//                 </h1>

//                 <p className="mt-4">
//                   Start now. Create an account to access and manage your
//                   documents.
//                 </p>
//                 <button
//                   onClick={() => setIsRegister(true)}
//                   className="bg-transparent border border-white text-white font-bold py-2 px-6 rounded-full mt-4"
//                 >
//                   Register<i className="lni lni-arrow-right ml-2"></i>
//                 </button>
//               </div>
//             )}
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }

// export default Registerlogin;

import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

const Registerlogin = ({ setUser }) => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  // ✅ ตรวจสอบ localStorage ถ้ามี token ให้นำทางไปหน้า Home
  useEffect(() => {
    const token = localStorage.getItem("authToken");
    const role = localStorage.getItem("role");
    if (token && role) {
      navigate(role === "admin" ? "/home" : "/inbox", { replace: true });
    }
  }, [navigate]);

  const handleLogin = (e) => {
    e.preventDefault();
    const mockUser = username === "admin" ? { role: "admin" } : { role: "user" };

    // ✅ บันทึกลง localStorage
    localStorage.setItem("authToken", "mock_token"); // จำลอง Token
    localStorage.setItem("role", mockUser.role); // บันทึก role

    setUser(mockUser); // อัปเดต state

    // ✅ นำทางไปหน้าที่เหมาะสม
    navigate(mockUser.role === "admin" ? "/home" : "/home");
  };

  return (
    <div className="h-screen flex justify-center items-center">
      <form onSubmit={handleLogin} className="bg-white p-6 rounded shadow-md w-80">
        <h2 className="text-lg font-bold mb-4">Login</h2>
        <div className="mb-4">
          <label className="block text-sm font-medium mb-1">Username</label>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full border border-gray-300 p-2 rounded"
            required
          />
        </div>
        <div className="mb-4">
          <label className="block text-sm font-medium mb-1">Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full border border-gray-300 p-2 rounded"
            required
          />
        </div>
        <button
          type="submit"
          className="w-full bg-blue-500 text-white py-2 rounded hover:bg-blue-600"
        >
          Login
        </button>
      </form>
    </div>
  );
};

export default Registerlogin;


















//
// import React, { useState } from "react";
// import "lineicons/dist/lineicons.css";
// import axios from "axios"; //ใช้ Axios ในการส่งคำขอ
// import { useNavigate } from "react-router-dom";

// const Registerlogin=()=> {
//   const [isRegister, setIsRegister] = useState(false);//จัดการสถานะ Register/Login
//   const navigate = useNavigate();// ใช้ navigate สำหรับเปลี่ยนหน้า
//   //เก็บค่าเมื่อผู้ใช้ทำการเปลี่ยนแปลงข้อมูลใน from
//   const [formData, setFormData] = useState({
//     name: "",
//     email: "",
//     branch: "",
//     factionPosition: "",
//     password: "",
//     username: "",
//   });

//   //ฟังก์ชันสำหรับจัดการการเปลี่ยนแปลงข้อมูลในฟอร์ม
//   const handleChange = (e) => {
//     setFormData({
//       ...formData, // คัดลอกค่าปัจจุบันใน formData
//       [e.target.name]: e.target.value, // อัปเดตฟิลด์ที่มีชื่อเดียวกับ e.target.name
//     });
//   };

//   //ฟังก์ชันสำหรับการจัดการ submit ฟอร์ม Register
//   const handleRegister = async (e) => {
//     e.preventDefault();// ป้องกันการรีเฟรชหน้า
//     try {
//       const response = await axios.post("http://localhost:5000/api/register", {
//         username: formData.username, // แมปชื่อฟิลด์ให้ตรงกับ Back-End
//         email: formData.email,
//         branch: formData.branch,
//         faction_position: formData.factionPosition,
//         password: formData.password,
//       });

//       //เมื่อทำการลงทะเบียนเสร็จ
//       alert(response.data.message); //แจ้งข้อความที่ได้รับจาก Back end
//       //เปลี่ยนไปที่ฟอร์ม Login อัตโนมัติ
//       setIsRegister(false);

//       console.log(response);
      

//     } catch (error) {
//       console.error(error.response.data.message || "Error occurred");
//       alert(error.response.data.message || "Registration failed");
//     }
//   };

//   //ฟังก์ชันสำหรับการจัดการ submit ฟอร์ม Login
//   const handleLogin = async (e) => {
//     e.preventDefault();
//     try{
//       const response = await axios.post("http://localhost:5000/api/login",{
//         username: formData.username,// แมปชื่อฟิลด์ให้ตรงกับ Back-End
//         password: formData.password,
//       });
//       alert(response.data.message); //แจ้งข้อความเมื่อ Login สำเร็จ
//       localStorage.setItem("token", response.data.token); //เก็บ Token

//       //เด้งไปหน้า Home
//       navigate("/home");
      
      

//     }catch(error){
//       console.error(error.response.data.message || "Error occurred");
//       alert(error.response.data.message || "Login failed");
//     }

//   };



//   return (
//     <div className="flex items-center justify-center h-screen bg-rose-100 font-sans overflow-hidden">
//       <div
//         className={`relative w-[768px] max-w-full min-h-[500px] bg-white rounded-3xl shadow-2xl overflow-hidden transition-all duration-500 ${
//           isRegister ? "right-panel-active" : ""
//         }`}
//       >
//         {/* Register Form */}
//         <div
//           className={`absolute top-0 left-0 w-1/2 h-full flex flex-col items-center justify-center bg-white px-12 text-center transition-all duration-500 ${
//             isRegister ? "translate-x-full opacity-100 z-50" : "opacity-0 z-10"
//           }`}
//         >
//           <form className="w-full" onSubmit={handleRegister} >
//             <h1 className="text-2xl font-bold mb-5">Register</h1>
//             <input
//               type="text"
//               name="username" //เพิ่ม name เพื่อผูกกับ state
//               placeholder="Username"
//               value={formData.username} //ผูกค่ากับ State
//               onChange={handleChange}// เรียกฟังก์ชัน handleChange เมื่อมีการเปลี่ยนแปลง
//               className="w-full bg-gray-100 rounded-lg py-3 px-4 mb-3"
//             />
//             <input
//               type="email"
//               name="email"
//               placeholder="Email"
//               value={formData.email}
//               onChange={handleChange}
//               className="w-full bg-gray-100 rounded-lg py-3 px-4 mb-3"
//             />
//             <select 
//             name="branch"
//             value={formData.branch}
//             onChange={handleChange}
//             className="w-full bg-gray-100 rounded-lg py-3 px-4 mb-3">
//               <option value="" disabled selected>
//                 {" "}
//                 Branch
//               </option>
//               <option value="Computer Engineering">วิศวกรรมคอมพิวเตอร์</option>
//               <option value="branch2">วิศวกรรมวัตกรรมอัจฉริยะ</option>
//               <option value="branch3">วิศวกรรมวัสดุ</option>
//               <option value="branch4">วิศวกรรมสิ่งแวดล้อม</option>
//               <option value="branch1">วิศวกรรมอุตสาหการ</option>
//               <option value="branch2">วิศวกรรมเคมี</option>
//               <option value="branch3">วิศวกรรมเครื่องกล</option>
//               <option value="branch4">วิศวกรรมโยธา</option>
//               <option value="branch4">วิศวกรรมไฟฟ้า</option>
//             </select>
//             <input
//               type="text"
//               name="factionPosition"
//               placeholder="Faction Position"
//               value={formData.factionPosition}
//               onChange={handleChange}
//               className="w-full bg-gray-100 rounded-lg py-3 px-4 mb-3"
//             />
//             <input
//               type="password"
//               name="password"
//               placeholder="Password"
//               value={formData.password}
//               onChange={handleChange}
//               className="w-full bg-gray-100 rounded-lg py-3 px-4 mb-3"
//             />
//             <button 
//             type='submit'
//             className="bg-rose-400 text-white font-bold py-2 px-6 rounded-full mt-3 cursor-pointer">
//               Register
//             </button>
//           </form>
//         </div>

//         {/* Login Form */}
//         <div
//           className={`absolute top-0 left-0 w-1/2 h-full flex flex-col items-center justify-center bg-white px-12 text-center transition-all duration-500 ${
//             isRegister ? "opacity-0 z-10" : "opacity-100 z-50"
//           }`}
//         >
//           <form className="w-full" onSubmit={handleLogin}>
//             <h1 className="text-2xl font-bold mb-10">Login here</h1>
//             <input
//               type="text"
//               name="username"
//               placeholder="Username"
//               value={formData.username}
//               onChange={handleChange}
//               className="w-full bg-gray-100 rounded-lg py-3 px-4 mb-3"
//             />
//             <input
//               type="password"
//               name="password"
//               placeholder="Password"
//               value={formData.password}
//               onChange={handleChange}
//               className="w-full bg-gray-100 rounded-lg py-3 px-4 mb-3"
//             />
//             <div className="flex items-center justify-between w-full mt-3">
//               <label className="flex items-center text-sm">
//                 <input type="checkbox" className="accent-gray-700 mr-2" />
//                 Remember me
//               </label>
//               <a href="#" className="text-sm text-gray-600 hover:text-rose-400">
//                 Forgot Password?
//               </a>
//             </div>
//             <button 
//             type="submit"
//             className="bg-rose-400 text-white font-bold py-2 px-6 rounded-full mt-3 cursor-pointer">
//               Login
//             </button>
//           </form>
//         </div>

//         {/* Overlay */}
//         <div
//           className={`absolute top-0 left-1/2 w-1/2 h-full overflow-hidden bg-cover bg-center bg-[url('./Team.gif')] flex items-center justify-center transition-transform duration-500 ${
//             isRegister ? "-translate-x-full" : "translate-x-0"
//           }`}
          
//         >
//           <div className="absolute inset-0 bg-red-700/35 from-rose-200/70 to-rose-100/50"></div>
//           <div className="relative w-1/2 text-white text-center px-6">
//             {isRegister ? (
//               <div>
//                 <h1 className="text-4xl font-bold mb-10">Hello Everyone</h1>
//                 <p className="mt-4 inline-flex">
//                   If you have an account, click here to login.
//                 </p>
//                 <button
//                   onClick={() => setIsRegister(false)}
//                   className="bg-transparent border border-white text-white font-bold py-2 px-6 rounded-full mt-4"
//                 >
//                   <i className="lni lni-arrow-left mr-2"></i>Login
//                 </button>
//               </div>
//             ) : (
//               <div>
//                 <h1 className="text-4xl font-bold whitespace-nowrap">
//                   Start E-DOC <br /> now
//                 </h1>

//                 <p className="mt-4">
//                   Start now. Create an account to access and manage your
//                   documents.
//                 </p>
//                 <button
//                   onClick={() => setIsRegister(true)}
//                   className="bg-transparent border border-white text-white font-bold py-2 px-6 rounded-full mt-4 cursor-pointer"
//                 >
//                   Register<i className="lni lni-arrow-right ml-2"></i>
//                 </button>
//               </div>
//             )}
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }

// export default Registerlogin;