import React, { useState, useEffect } from "react";
import { AiOutlineLogout, AiOutlineMenu, AiOutlineClose } from "react-icons/ai";
import { FiUser } from "react-icons/fi";
import { PiAddressBookFill } from "react-icons/pi";
import { Link, useNavigate, useLocation, Outlet  } from "react-router-dom"; // ✅ เพิ่ม Outlet
import N from "../assets/N.png";

const AdminLayout = ({ setUser }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [activeLink, setActiveLink] = useState("");
const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("authToken");
    if (!token) {
      navigate("/login", { replace: true });
    }
  }, [navigate]);

  useEffect(() => {
    const currentPath = location.pathname.split("/")[2]; // ✅ จะได้ home, inbox, ...
    setActiveLink(currentPath);
  }, [location]);

  const handleLogout = () => {
    localStorage.clear(); // ล้างทุกอย่างใน localStorage
    if (setUser) setUser(null);
    navigate("/");
  };

    const navItems = [
    { path: "home", label: "Home" },
    { path: "inbox", label: "Inbox" },
    { path: "savedbox", label: "Saved box" },
    { path: "sentbox", label: "Sent box" },
    {
      path: "contacts",
      label: (
        <div className="flex items-center">
          <PiAddressBookFill className="mr-1 size-5" /> Contact Directory
        </div>
      ),
    },
  ];

  return (
     <div>
      {/* Navbar */}
      <div className="bg-[#8C1730] sticky top-0 z-50">
        <header className="flex justify-between items-center px-4 md:px-8 py-3 border-b border-[#8C1730]">
          {/* Logo */}
          <div className="flex items-center space-x-3">
            <img src={N} alt="Logo" className="h-13 w-auto" />
             <div className="hidden md:flex lg:hidden flex-col items-center pr-6y">
              <h1 className="text-2xl font-medium text-white">E-</h1>
              <h1 className="text-2xl font-bold text-white">Doc</h1>
            </div>
            <div className="flex md:hidden lg:flex flex-row items-baseline space-x-0.5">
              <h1 className="text-3xl font-medium text-white">E</h1>
              <h1 className="text-3xl font-bold text-white">-Doc</h1>
            </div>

          </div>

          {/* Full nav (desktop) */}
          <nav className="hidden md:flex space-x-4 font-semibold">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={`/admin/${item.path}`}
                className={`px-4 py-3 rounded-lg ${
                  activeLink === item.path
                    ? "bg-white text-gray-900 font-bold"
                    : "text-white hover:text-gray-700 hover:bg-[#f9f0e9]"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Right side (desktop) */}
          <div className="hidden md:flex items-center space-x-3">
            <button
              onClick={handleLogout}
              className="flex items-center px-3 py-1 border border-white rounded-full font-medium text-white hover:text-gray-900 hover:bg-white transition cursor-pointer"
            >
              <AiOutlineLogout className="mr-1" /> Log out
            </button>
            <Link
              to="/admin/profile"
              className="w-9 h-9 flex items-center justify-center border border-white rounded-full text-gray-900 bg-[#f3e2e6] hover:bg-white focus:bg-white transition"
            >
              <FiUser />
            </Link>
          </div>

          {/* Hamburger (mobile only) */}
          <button
            className="md:hidden text-white text-2xl cursor-pointer"
            onClick={() => setIsDrawerOpen(true)}
          >
            <AiOutlineMenu />
          </button>
        </header>
      </div>

      {/* Drawer - mobile only */}
      {isDrawerOpen && (
        <div className="fixed inset-0 z-40 bg-black/50 bg-opacity-40 md:hidden">
          {/* Drawer Panel (slide from right) */}
          <div className="fixed top-18 right-0 w-72 h-full bg-white shadow-lg p-4 z-50 transform transition-transform duration-300">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-[#751328]">เมนู</h2>
              <button
                onClick={() => setIsDrawerOpen(false)}
                className="text-2xl text-gray-700 hover:text-red-600 cursor-pointer"
              >
                <AiOutlineClose />
              </button>
            </div>

            <nav className="flex flex-col space-y-3">
              {navItems.map((item) => (
                <Link
                  key={item.path}
                  to={`/admin/${item.path}`}
                  onClick={() => setIsDrawerOpen(false)}
                  className={`px-4 py-2 rounded-lg ${
                    activeLink === item.path
                      ? "bg-[#f7eaed] text-[#8C1730] font-bold"
                      : "text-gray-900"
                  }`}
                >
                  {item.label}
                </Link>
              ))}
               {/* โปรไฟล์ */}
              <Link
                to="/admin/profile"
                onClick={() => setIsDrawerOpen(false)}
                className={`flex items-center px-4 py-2 rounded-lg ${
                  activeLink === "profile"
                    ? "bg-[#f7eaed] text-[#8C1730] font-bold"
                    : "text-gray-900"
                }`}
              >
                <FiUser className="mr-2" />
                Profile
              </Link>
            </nav>

            <div className="mt-6 flex flex-col space-y-2">
              <button
                onClick={handleLogout}
                className="flex items-center justify-center cursor pointer px-3 py-2 border border-[#8C1730] text-[#8C1730] rounded-full hover:bg-[#f3e2e6]"
              >
                <AiOutlineLogout className="mr-2" /> Log out
              </button>
            </div>
          </div>

          {/* Click outside to close drawer */}
          <div
            className="absolute inset-0"
            onClick={() => setIsDrawerOpen(false)}
          ></div>
        </div>
      )}

      {/* ✅ ใช้ Outlet แทน children */}
      <main>
        <Outlet />
      </main>
    </div>
  );
};

export default AdminLayout;


















// // final 100% 
// import React, { useState, useEffect } from "react";
// import { AiOutlineSearch, AiOutlineLogout } from "react-icons/ai";
// import { FiUser } from "react-icons/fi";
// import { PiAddressBookFill } from "react-icons/pi";
// import { Link, useNavigate, useLocation } from "react-router-dom";
// import NU from "../assets/NU.png";

// const AdminLayout = ({ children,setUser  }) => {
//   const navigate = useNavigate();
//   const location = useLocation();
//   const [activeLink, setActiveLink] = useState("");

//   // ✅ เช็คการล็อกอิน ถ้าไม่มี token ให้ redirect ไป /login
//   useEffect(() => {
//     const token = localStorage.getItem("authToken");
//     if (!token) {
//       navigate("/login", { replace: true });
//     }
//   }, [navigate]);

//   // ✅ ตั้งค่า activeLink อัตโนมัติจาก pathname
//   useEffect(() => {
//     const currentPath = location.pathname.split("/")[1]; // ดึงชื่อ path เช่น "inbox"
//     setActiveLink(currentPath);
//   }, [location]);

//   // ✅ ฟังก์ชัน Log out
//   const handleLogout = () => {
//     localStorage.removeItem("authToken");
//     localStorage.removeItem("role");
//     setUser(null); // ✅ แจ้ง App.js ว่าผู้ใช้ล็อกเอาต์แล้ว
//     navigate("/login");
//   };

//   return (
//     <div>
//       <div className="bg-[#FBF6F6]  sticky top-0 z-50">
//         {/* Header */}
//         <header className="navbar flex justify-between items-center pt-2 px-11 pb-1">
//           {/* Logo and Title */}
//           <div className="flex items-center space-x-2">
//             <img src={NU} alt="Logo" className="h-12" />
//             <h1 className="text-2xl font-semibold">NU e-Doc</h1>
//           </div>

//           {/* Search Box */}
//           <div className="flex-1 flex justify-center">
//             <div className="flex items-center border border-[#900] rounded-full px-2 py-1">
//               <AiOutlineSearch className="text-[#0f0e0e] mr-1" />
//               <input
//                 type="text"
//                 placeholder="search"
//                 className="bg-transparent outline-none text-[#171616] placeholder-[#0b0b0b] px-2"
//               />
//             </div>
//           </div>

//           {/* Profile and Logout */}
//           <div className="flex items-center space-x-4">
//             <button
//               onClick={handleLogout}
//               className="flex items-center rounded-full px-3 py-1 border border-[#900] text-[#0b0b0b] hover:text-white hover:bg-red-900 cursor-pointer"
//             >
//               <AiOutlineLogout className="mr-1" /> Log out
//             </button>
//             <div className="w-8 h-8 rounded-full border border-[#900] flex items-center justify-center hover:bg-red-900">
//               <Link to="/profile">
//                 <FiUser className="text-gray-800 hover:text-white" />
//               </Link>
//             </div>
//           </div>
//         </header>

//         {/* Navigation Bar */}
//         <nav className="flex justify-center font-semibold border-b border-[#8C1730] px-48">
//           {[
//             { path: "home", label: "Home" },
//             { path: "inbox", label: "Inbox" },
//             { path: "savedbox", label: "Saved box" },
//             { path: "sentbox", label: "Sent box" },
//             {
//               path: "contacts",
//               label: (
//                 <>
//                   <PiAddressBookFill className="mr-1 size-6" /> สมุดรายชื่อ
//                 </>
//               ),
//             },
//           ].map((item) => (
//             <Link
//               key={item.path}
//               to={`/${item.path}`}
//               className={`px-8 py-2 rounded-t-xl flex items-center ${activeLink === item.path ? "bg-[#8C1730] text-white font-bold" : "text-gray-800"
//                 }`}
//             >
//               {item.label}
//             </Link>
//           ))}
//         </nav>
//       </div>
//       {/* Main Content */}
//       <main>{children}</main>
//     </div>

//   );
// };

// export default AdminLayout;



//ใช้ตอนนี้ล่าสุด
// import React, { useState, useEffect } from "react";
// import { AiOutlineSearch, AiOutlineLogout } from "react-icons/ai";
// import { FiUser } from "react-icons/fi";
// import { PiAddressBookFill } from "react-icons/pi";
// import { Link, useNavigate, useLocation, Outlet } from "react-router-dom"; // ✅ เพิ่ม Outlet
// import NU from "../assets/NU.png";

// const AdminLayout = ({ setUser }) => {
//   const navigate = useNavigate();
//   const location = useLocation();
//   const [activeLink, setActiveLink] = useState("");

//   useEffect(() => {
//     const token = localStorage.getItem("authToken");
//     if (!token) {
//       navigate("/login", { replace: true });
//     }
//   }, [navigate]);

//   useEffect(() => {
//     const currentPath = location.pathname.split("/")[2]; // ✅ จะได้ home, inbox, ...
//     setActiveLink(currentPath);
//   }, [location]);

//   const handleLogout = () => {
//     localStorage.clear(); // ล้างทุกอย่างใน localStorage
//     if (setUser) setUser(null);
//     navigate("/");
//   };

//   return (
//     <div>
//       <div className="bg-[#FBF6F6] sticky top-0 z-50">
//         <header className="navbar flex justify-between items-center pt-2 px-11 pb-1">
//           <div className="flex items-center space-x-2">
//             <img src={NU} alt="Logo" className="h-12" />
//             <h1 className="text-2xl font-semibold">NU e-Doc</h1>
//           </div>

//           <div className="flex-1 flex justify-center">
//             <div className="flex items-center border border-[#900] rounded-full px-2 py-1">
//               <AiOutlineSearch className="text-[#0f0e0e] mr-1" />
//               <input
//                 type="text"
//                 placeholder="search"
//                 className="bg-transparent outline-none text-[#171616] placeholder-[#0b0b0b] px-2"
//               />
//             </div>
//           </div>

//           <div className="flex items-center space-x-4">
//             <button
//               onClick={handleLogout}
//               className="flex items-center rounded-full px-3 py-1 border border-[#900] text-[#0b0b0b] hover:text-white hover:bg-red-900 cursor-pointer"
//             >
//               <AiOutlineLogout className="mr-1" /> Log out
//             </button>
//             <div className="w-8 h-8 rounded-full border border-[#900] flex items-center justify-center hover:bg-red-900">
//               <Link to="/admin/profile">
//                 <FiUser className="text-gray-800 hover:text-white" />
//               </Link>
//             </div>
//           </div>
//         </header>

//         <nav className="flex justify-center font-semibold border-b border-[#8C1730] px-48">
//           {[
//             { path: "home", label: "Home" },
//             { path: "inbox", label: "Inbox" },
//             { path: "savedbox", label: "Saved box" },
//             { path: "sentbox", label: "Sent box" },
//             {
//               path: "contacts",
//               label: (
//                 <>
//                   <PiAddressBookFill className="mr-1 size-6" /> สมุดรายชื่อ
//                 </>
//               ),
//             },
//           ].map((item) => (
//             <Link
//               key={item.path}
//               to={`/admin/${item.path}`} // ✅ สำคัญมาก
//               className={`px-8 py-2 rounded-t-xl flex items-center ${
//                 activeLink === item.path
//                   ? "bg-[#8C1730] text-white font-bold"
//                   : "text-gray-800"
//               }`}
//             >
//               {item.label}
//             </Link>
//           ))}
//         </nav>
//       </div>

//       {/* ✅ ใช้ Outlet แทน children */}
//       <main>
//         <Outlet />
//       </main>
//     </div>
//   );
// };

// export default AdminLayout;


