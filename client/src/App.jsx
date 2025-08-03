// import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
// import { useState, useEffect } from "react";
// import AdminRoutes from "./routes/AdminRoutes";
// import UserRoutes from "./routes/UserRoutes";
// import Registerlogin from "./components/common/Registerlogin";

// const App = () => {
//   const [user, setUser] = useState(null); // เก็บข้อมูลผู้ใช้
//   return (
//     <Router>
//       <Routes>
//         <Route path="/login" element={<Registerlogin setUser={setUser} />} />
//         {user ? (
//           user.role === "admin" ? (
//             <Route path="/*" element={<AdminRoutes user={user} />} />
//           ) : (
//             <Route path="/*" element={<UserRoutes user={user} />} />
//           )
//         ) : (
//           <Route path="*" element={<Navigate to="/login" />} />
//         )}
//       </Routes>
//     </Router>
//   );
// };
// export default App;

// //final ตอนรีเฟรช หน้าไหนหน้านั้น
// import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
// import { useState, useEffect } from "react";
// import AdminRoutes from "./routes/AdminRoutes";
// import UserRoutes from "./routes/UserRoutes";
// import Registerlogin from "./components/common/Registerlogin";

// function App() {
//   // ✅ โหลดค่า user จาก localStorage ตั้งแต่แรก
//   const [user, setUser] = useState(() => {
//     const token = localStorage.getItem("authToken");
//     const role = localStorage.getItem("role");
//     return token && role ? { role } : null;
//   });

//   useEffect(() => {
//     const token = localStorage.getItem("authToken");
//     const role = localStorage.getItem("role");

//     if (token && role) {
//       setUser({ role });
//     }
//   }, []);

//   return (
//     <Router>
//       <Routes>
//         <Route path="/login" element={<Registerlogin setUser={setUser} />} />

//         {/* ✅ ให้ route แสดงตาม role ทันที โดยไม่ต้องเด้งไปหน้าอื่น */}
//         {user?.role === "admin" && <Route path="/*" element={<AdminRoutes user={user} setUser={setUser} />} />}
//         {user?.role === "user" && <Route path="/*" element={<UserRoutes user={user} setUser={setUser} />} />}

//         {/* ✅ ป้องกันกรณีไม่ได้ล็อกอิน */}
//         {!user && <Route path="/*" element={<Navigate to="/login" />} />}
//       </Routes>
//     </Router>
//   );
// }

// export default App;

// import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
// import { useState, useEffect } from "react";
// import AdminRoutes from "./routes/AdminRoutes";
// import UserRoutes from "./routes/UserRoutes";
// import Registerlogin from "./components/common/Registerlogin";
// import Ket_loginRegister from "./components/common/Ket_loginRegister";

// const App = () => {

//   return (
//     <Router>
//       <Routes>
//       <Route path="/*" element={<AdminRoutes />} />
//       </Routes>
//     </Router>
//   );
// };

// export default App;
import { BrowserRouter as Router, Routes, Route, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import AdminRoutes from "./routes/AdminRoutes";
import UserRoutes from "./routes/UserRoutes";
import KetRegisterlogin from "./components/common/Ket_loginRegister";
//


const HomeRedirector = () => {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user")); // ดึง user จาก localStorage

  useEffect(() => {
    if (!user) {
      navigate("/");
    } else if (user.roleName === "Admin") {
      navigate("/admin/home"); // ✅ เปลี่ยนเป็น path สำหรับแอดมิน
    } else if (user.roleName === "User") {
      navigate("/user/home"); // ✅ เปลี่ยนเป็น path สำหรับยูสเซอร์
    } else {
      navigate("/");
    }
  }, [user, navigate]);

  return null; // ไม่มีการแสดงผล
};

const App = () => {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<KetRegisterlogin />} />
        <Route path="/home" element={<HomeRedirector />} /> {/* ✅ Redirect ตาม role */}
        <Route path="/admin/*" element={<AdminRoutes />} />  {/* ✅ เส้นทางของ Admin */}
        <Route path="/user/*" element={<UserRoutes />} />    {/* ✅ เส้นทางของ User */}
      </Routes>
    </Router>
  );
};

export default App;
