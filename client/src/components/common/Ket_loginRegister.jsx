// import React, { useState } from "react";
// import "lineicons/dist/lineicons.css";
// import axios from "axios"; //ใช้ Axios ในการส่งคำขอ
// import { useNavigate } from "react-router-dom";
// import { Link } from "react-router-dom";
// import { PiEyeLight, PiEyeClosedLight } from "react-icons/pi";

// function KetRegisterlogin() {
//   const [isRegister, setIsRegister] = useState(false); //จัดการสถานะ Register/Login
//     const [showPassword, setShowPassword] = useState(false); //close/showPassword
//   const navigate = useNavigate(); // ใช้ navigate สำหรับเปลี่ยนหน้า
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
//     e.preventDefault(); // ป้องกันการรีเฟรชหน้า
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
//     try {
//       const response = await axios.post("http://localhost:5000/api/login", {
//         username: formData.username, // แมปชื่อฟิลด์ให้ตรงกับ Back-End
//         password: formData.password,
//       });
//       alert(response.data.message); //แจ้งข้อความเมื่อ Login สำเร็จ
//       console.log("Login Response:", response.data); // ✅ ดูค่าที่กลับมา

//       // ✅ เก็บ token และข้อมูล role
//       localStorage.setItem("authToken", response.data.token); //เก็บ Token
//       localStorage.setItem("role", response.data.user.roleName); // เก็บ roleName เช่น Admin หรือ User
//       localStorage.setItem("user", JSON.stringify(response.data.user)); // ✅ เพิ่มอันนี้

//       const role = response.data.user.roleName;
//       if (role === "Admin") {
//         navigate("/admin/home");
//       } else {
//         navigate("/user/home");
//       }
//     } catch (error) {
//       console.error(error.response.data.message || "Error occurred");
//       alert(error.response.data.message || "Login failed");
//     }
//   };

//   return (
//     <div className="flex items-center justify-center h-screen bg-rose-100 font-sans overflow-hidden">
//       <div
//         // className={`relative w-[768px] max-w-full min-h-[500px] bg-white rounded-3xl shadow-2xl overflow-hidden transition-all duration-500 ${
//         //   isRegister ? "right-panel-active" : ""
//         // }`}
//         className={`relative w-[768px] max-w-full min-h-[500px] bg-white rounded-3xl shadow-2xl overflow-hidden transition-all duration-500 ${isRegister ? "right-panel-active" : ""
//           }`}
//       >
//         {/* Register Form */}
//         <div
//           // className={`absolute top-0 left-0 w-1/2 h-full flex flex-col items-center justify-center bg-white px-12 text-center transition-all duration-500 ${
//           //   isRegister ? "translate-x-full opacity-100 z-50" : "opacity-0 z-10"
//           // }`}
//           className={`absolute top-0 left-0 w-1/2 h-full flex flex-col items-center justify-center bg-white px-12 text-center transition-all duration-500 ${isRegister ? "translate-x-full opacity-100 z-50" : "opacity-0 z-10"
//             }`}
//         >
//           <form className="w-full" onSubmit={handleRegister}>
//             <h1 className="text-2xl font-bold mb-5">Register</h1>
//             <input
//               type="text"
//               name="username" //เพิ่ม name เพื่อผูกกับ state
//               placeholder="Username"
//               value={formData.username} //ผูกค่ากับ State
//               onChange={handleChange} // เรียกฟังก์ชัน handleChange เมื่อมีการเปลี่ยนแปลง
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
//               name="branch"
//               value={formData.branch}
//               onChange={handleChange}
//               className="w-full bg-gray-100 rounded-lg py-3 px-4 mb-3"
//             >
//               <option value="" disabled selected>
//                 {" "}
//                 Branch
//               </option>
//               <option value="Computer Engineering">Computer Engineering</option>
//               <option value="Intelligent Innovative Engineering">
//                 Intelligent Innovative Engineering
//               </option>
//               <option value="Materials Engineering">
//                 Materials Engineering
//               </option>
//               <option value="Environmental Engineering">
//                 Environmental Engineering
//               </option>
//               <option value="Industrial Engineering">
//                 Industrial Engineering
//               </option>
//               <option value="Chemical Engineering">Chemical Engineering</option>
//               <option value="Mechanical Engineering">
//                 Mechanical Engineering
//               </option>
//               <option value="Civil Engineering">Civil Engineering</option>
//               <option value="Electrical Engineering">
//                 Electrical Engineering
//               </option>
//             </select>
//             <input
//               type="text"
//               name="factionPosition"
//               placeholder="Faction Position"
//               value={formData.factionPosition}
//               onChange={handleChange}
//               className="w-full bg-gray-100 rounded-lg py-3 px-4 mb-3"
//             />
//             {/* <input
//               type="password"
//               name="password"
//               placeholder="Password"
//               value={formData.password}
//               onChange={handleChange}
//               className="w-full bg-gray-100 rounded-lg py-3 px-4 mb-3"
//             /> */}
//             <div className="relative w-full mb-3">
//               <input
//                 type={showPassword ? "text" : "password"}
//                 name="password"
//                 placeholder="Password"
//                 value={formData.password}
//                 onChange={handleChange}
//                 className="w-full bg-gray-100 rounded-lg py-3 px-4 pr-10"
//               />
//               <span
//                 onClick={() => setShowPassword(!showPassword)}
//                 className="absolute right-3 top-3.5 cursor-pointer text-gray-500"
//               >
//                 {showPassword ? <PiEyeClosedLight /> : <PiEyeLight />}
//               </span>
//             </div>
//             <button
//               type="submit"
//               className="bg-rose-400 text-white font-bold py-2 px-6 rounded-full mt-3"
//             >
//               Register
//             </button>
//           </form>
//         </div>

//         {/* Login Form */}
//         <div
//           // className={`absolute top-0 left-0 w-1/2 h-full flex flex-col items-center justify-center bg-white px-12 text-center transition-all duration-500
//           //   ${isRegister ? "opacity-0 z-10" : "opacity-100 z-50"
//           // }`}
//           className={`absolute top-0 left-0 w-1/2 h-full flex flex-col items-center justify-center bg-white px-12 text-center transition-all duration-500 ${isRegister ? "opacity-0 z-10" : "opacity-100 z-50"
//             }`}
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
//             {/* <input
//               type="password"
//               name="password"
//               placeholder="Password"
//               value={formData.password}
//               onChange={handleChange}
//               className="w-full bg-gray-100 rounded-lg py-3 px-4 mb-3"
//             /> */}
//             <div className="relative w-full mb-3">
//               <input
//                 type={showPassword ? "text" : "password"}
//                 name="password"
//                 placeholder="Password"
//                 value={formData.password}
//                 onChange={handleChange}
//                 className="w-full bg-gray-100 rounded-lg py-3 px-4 pr-10"
//               />
//               <span
//                 onClick={() => setShowPassword(!showPassword)}
//                 className="absolute right-3 top-3.5 cursor-pointer text-gray-500"
//               >
//                 {showPassword ? <PiEyeClosedLight /> : <PiEyeLight />}
//               </span>
//             </div>
//             <div className="flex items-center justify-between w-full mt-3">
//               <label className="flex items-center text-sm">
//                 <input type="checkbox" className="accent-gray-700 mr-2" />
//                 Remember me
//               </label>
//               <Link
//                 to="/forgot-password"
//                 className="text-sm text-gray-600 hover:text-rose-400"
//               >
//                 Forgot Password?
//               </Link>
//             </div>
//             <button
//               type="submit"
//               className="bg-rose-400 text-white font-bold py-2 px-6 rounded-full mt-3"
//             >
//               Login
//             </button>
//           </form>
//         </div>

//         {/* Overlay */}
//         <div
//           // className={`absolute top-0 left-1/2 w-1/2 h-full overflow-hidden bg-cover bg-center bg-[url('./Team.gif')] flex items-center justify-center transition-transform duration-500 ${
//           //   isRegister ? "-translate-x-full" : "translate-x-0"
//           // }`}
//            className={`absolute top-0 left-1/2 w-1/2 h-full overflow-hidden bg-cover bg-center bg-[url('./Team.gif')] flex items-center justify-center transition-transform duration-500 ${isRegister ? "-translate-x-full" : "translate-x-0"
//             }`}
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

// export default KetRegisterlogin;

// แค่เปลี่ยน UI
import React, { useState } from "react";
import "lineicons/dist/lineicons.css";
import axios from "axios"; //ใช้ Axios ในการส่งคำขอ
import { useNavigate } from "react-router-dom";
import { PiEyeLight, PiEyeClosedLight } from "react-icons/pi";

function KetRegisterlogin() {
  const [isRegister, setIsRegister] = useState(false); //จัดการสถานะ Register/Login
  const [showPassword, setShowPassword] = useState(false); //close/showPassword
  const navigate = useNavigate(); // ใช้ navigate สำหรับเปลี่ยนหน้า
  //เก็บค่าเมื่อผู้ใช้ทำการเปลี่ยนแปลงข้อมูลใน from
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    branch: "",
    factionPosition: "",
    password: "",
    username: "",
  });

  //ฟังก์ชันสำหรับจัดการการเปลี่ยนแปลงข้อมูลในฟอร์ม
  const handleChange = (e) => {
    setFormData({
      ...formData, // คัดลอกค่าปัจจุบันใน formData
      [e.target.name]: e.target.value, // อัปเดตฟิลด์ที่มีชื่อเดียวกับ e.target.name
    });
  };

  //ฟังก์ชันสำหรับการจัดการ submit ฟอร์ม Register
  const handleRegister = async (e) => {
    e.preventDefault(); // ป้องกันการรีเฟรชหน้า
    try {
      const response = await axios.post("http://localhost:5000/api/register", {
        username: formData.username, // แมปชื่อฟิลด์ให้ตรงกับ Back-End
        email: formData.email,
        branch: formData.branch,
        faction_position: formData.factionPosition,
        password: formData.password,
      });

      //เมื่อทำการลงทะเบียนเสร็จ
      alert(response.data.message); //แจ้งข้อความที่ได้รับจาก Back end
      //เปลี่ยนไปที่ฟอร์ม Login อัตโนมัติ
      setIsRegister(false);

      console.log(response);
    } catch (error) {
      console.error(error.response.data.message || "Error occurred");
      alert(error.response.data.message || "Registration failed");
    }
  };

  //ฟังก์ชันสำหรับการจัดการ submit ฟอร์ม Login
  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post("http://localhost:5000/api/login", {
        username: formData.username, // แมปชื่อฟิลด์ให้ตรงกับ Back-End
        password: formData.password,
      });
      alert(response.data.message); //แจ้งข้อความเมื่อ Login สำเร็จ
      console.log("Login Response:", response.data); // ✅ ดูค่าที่กลับมา

      // ✅ เก็บ token และข้อมูล role
      localStorage.setItem("authToken", response.data.token); //เก็บ Token
      localStorage.setItem("role", response.data.user.roleName); // เก็บ roleName เช่น Admin หรือ User
      localStorage.setItem("user", JSON.stringify(response.data.user)); // ✅ เพิ่มอันนี้

      const role = response.data.user.roleName;
      if (role === "Admin") {
        navigate("/admin/home");
      } else {
        navigate("/user/home");
      }
    } catch (error) {
      console.error(error.response.data.message || "Error occurred");
      alert(error.response.data.message || "Login failed");
    }
  };

  return (
    <div className="flex items-center justify-center h-screen bg-[radial-gradient(circle,#dfc5ca,#fbcad4,#d28e9c,#c0526a,#8C1730)] font-sans overflow-hidden">
      <div
        className={`relative w-[768px] max-w-full min-h-[500px] bg-white rounded-3xl shadow-2xl overflow-hidden transition-all duration-500 ${
          isRegister ? "right-panel-active" : ""
        }`}
      >
        {/* Register Form */}
        <div
          className={`absolute top-0 left-0 w-1/2 h-full flex flex-col items-center justify-center bg-white px-12 text-center transition-all duration-500 ${
            isRegister ? "translate-x-full opacity-100 z-50" : "opacity-0 z-10"
          }`}
        >
          <form className="w-full " onSubmit={handleRegister}>
            <h1 className="text-2xl font-bold mb-5 text-gray-800">Register</h1>
            <input
              type="text"
              name="username" //เพิ่ม name เพื่อผูกกับ state
              placeholder="Username"
              value={formData.username} //ผูกค่ากับ State
              onChange={handleChange} // เรียกฟังก์ชัน handleChange เมื่อมีการเปลี่ยนแปลง
              className="w-full bg-gray-100 rounded-lg py-3 px-4 mb-3"
            />
            <input
              type="email"
              name="email"
              placeholder="Email"
              value={formData.email}
              onChange={handleChange}
              className="w-full bg-gray-100 rounded-lg py-3 px-4 mb-3"
            />
            <select
              name="branch"
              value={formData.branch}
              onChange={handleChange}
              className="w-full bg-gray-100 rounded-lg py-3 px-4 mb-3"
            >
              <option value="" disabled selected>
                {" "}
                Branch
              </option>
              <option value="Computer Engineering">Computer Engineering</option>
              <option value="Intelligent Innovative Engineering">
                Intelligent Innovative Engineering
              </option>
              <option value="Materials Engineering">
                Materials Engineering
              </option>
              <option value="Environmental Engineering">
                Environmental Engineering
              </option>
              <option value="Industrial Engineering">
                Industrial Engineering
              </option>
              <option value="Chemical Engineering">Chemical Engineering</option>
              <option value="Mechanical Engineering">
                Mechanical Engineering
              </option>
              <option value="Civil Engineering">Civil Engineering</option>
              <option value="Electrical Engineering">
                Electrical Engineering
              </option>
            </select>
            <input
              type="text"
              name="factionPosition"
              placeholder="Department"
              value={formData.factionPosition}
              onChange={handleChange}
              className="w-full bg-gray-100 rounded-lg py-3 px-4 mb-3"
            />
            {/* <input
              type="password"
              name="password"
              placeholder="Password"
              value={formData.password}
              onChange={handleChange}
              className="w-full bg-gray-100 rounded-lg py-3 px-4 mb-3"
            /> */}
            <div className="relative w-full mb-3">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Password"
                value={formData.password}
                onChange={handleChange}
                className="w-full bg-gray-100 rounded-lg py-3 px-4 pr-10"
              />
              <span
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-3.5 cursor-pointer text-gray-500"
              >
                {showPassword ? <PiEyeClosedLight /> : <PiEyeLight />}
              </span>
            </div>
            <button
              type="submit"
              className="bg-[#8C1730] text-white cursor-pointer hover:bg-red-900 font-bold py-2 px-6 rounded-full mt-3"
            >
              Register
            </button>
          </form>
        </div>

        {/* Login Form */}
        <div
          className={`absolute top-0 left-0 w-1/2 h-full flex flex-col items-center justify-center bg-white px-12 text-center transition-all duration-500 ${
            isRegister ? "opacity-0 z-10" : "opacity-100 z-50"
          }`}
        >
          <form className="w-full" onSubmit={handleLogin}>
            <h1 className="text-2xl font-bold mb-10 text-gray-800">
              Login here
            </h1>
            <input
              type="text"
              name="username"
              placeholder="Username"
              value={formData.username}
              onChange={handleChange}
              className="w-full bg-gray-100 rounded-lg py-3 px-4 mb-3"
            />
            {/* <input
              type="password"
              name="password"
              placeholder="Password"
              value={formData.password}
              onChange={handleChange}
              className="w-full bg-gray-100 rounded-lg py-3 px-4 mb-3"
            /> */}
            <div className="relative w-full mb-3">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Password"
                value={formData.password}
                onChange={handleChange}
                className="w-full bg-gray-100 rounded-lg py-3 px-4 pr-10"
              />
              <span
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-3.5 cursor-pointer text-gray-500"
              >
                {showPassword ? <PiEyeClosedLight /> : <PiEyeLight />}
              </span>
            </div>

            <button
              type="submit"
              className="bg-[#8C1730] text-white font-bold py-2 px-6 rounded-full mt-3 cursor-pointer hover:bg-red-900"
            >
              Login
            </button>
          </form>
        </div>

        {/* Overlay */}
        <div
          className={`absolute top-0 left-1/2 w-1/2 h-full overflow-hidden bg-cover bg-center bg-[url('./Team.gif')] flex items-center justify-center transition-transform duration-500 ${
            isRegister ? "-translate-x-full" : "translate-x-0"
          }`}
        >
          <div className="absolute inset-0 bg-red-200/30 from-rose-200/70 to-rose-100/50"></div>
          <div className="relative w-1/2 text-white text-center px-6">
            {isRegister ? (
              <div>
                <h1
                  className="text-4xl font-bold mb-10"
                  style={{
                    WebkitTextStroke: "0px oklch(0.885 0.062 18.334)",
                    color: "oklch(0.278 0.033 256.848)", // เทาเข้ม
                    textShadow: "0px 3px 4px oklch(0.808 0.114 19.571)", // เงาสีม่วงอ่อน
                  }}
                >
                  Hello Everyone
                </h1>
                <p
                  className="mt-4 inline-flex"
                  style={{
                    color: "oklch(0.373 0.034 259.733)",
                    textShadow: "1px 2px 5px oklch(0.704 0.191 22.216)",
                  }}
                >
                  If you have an account, click here to login.
                </p>
                <button
                  onClick={() => setIsRegister(false)}
                  className="bg-transparent border border-white text-gray-800 hover:bg-[#8C1730]  hover:text-white font-bold py-2 px-6 rounded-full mt-4"
                >
                  <i className="lni lni-arrow-left mr-2"></i>Login
                </button>
              </div>
            ) : (
              <div>
                <h1
                  className="text-4xl font-bold whitespace-nowrap"
                  style={{
                    WebkitTextStroke: "1px oklch(0.885 0.062 18.334)",
                    color: "oklch(0.278 0.033 256.848)", // เทาเข้ม
                    textShadow: "0px 3px 4px oklch(0.808 0.114 19.571)", // เงาสีม่วงอ่อน
                  }}
                >
                  Start E-DOC <br /> now
                </h1>

                <p
                  className="mt-4"
                  style={{
                    color: "oklch(0.373 0.034 259.733)",
                    textShadow: "1px 2px 5px oklch(0.704 0.191 22.216)",
                  }}
                >
                  Start now. Create an account to access and manage your
                  documents.
                </p>
                <button
                  onClick={() => setIsRegister(true)}
                  className="bg-transparent border border-red-900 text-gray-800 hover:bg-[#8C1730]  hover:text-white font-bold py-2 px-6 rounded-full mt-4 cursor-pointer"
                >
                  Register<i className="lni lni-arrow-right ml-2"></i>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default KetRegisterlogin;