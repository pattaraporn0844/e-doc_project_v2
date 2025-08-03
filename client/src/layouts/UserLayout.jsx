import { React, useState, useEffect } from 'react';
import  { AiOutlineLogout, AiOutlineMenu, AiOutlineClose } from 'react-icons/ai';
import { FiUser } from 'react-icons/fi';
import { Link, useNavigate, useLocation, Outlet } from 'react-router-dom';
import N from "../assets/N.png";


const UserLayout = ({  setUser }) => {
  const [activeLink, setActiveLink] = useState('');
  const navigate = useNavigate();
  const location = useLocation();
const [menuOpen, setMenuOpen] = useState(false);
const [isDrawerOpen, setIsDrawerOpen] = useState(false);

// ✅ เช็คการล็อกอิน ถ้าไม่มี token ให้ redirect ไป /login
  useEffect(() => {
    const token = localStorage.getItem("authToken");
    if (!token) {
      navigate("/login", { replace: true });
    }
  }, [navigate]);

  // ✅ ตั้งค่า activeLink อัตโนมัติจาก pathname
  useEffect(() => {
    const currentPath = location.pathname.split("/")[2]; // ดึงชื่อ path เช่น "inbox"
    setActiveLink(currentPath);
  }, [location]);

  // ✅ ฟังก์ชัน Logout
  const handleLogout = () => {
    localStorage.removeItem("authToken");
    localStorage.removeItem("role");
    if (setUser) setUser(null);
    navigate("/");
  };

   const navItems = [
      { path: "home", label: "Home" },
      { path: "inbox", label: "Inbox" },
    ];

  return (
 <div>
          {/* Navbar */}
          <div className="bg-[#8C1730] sticky top-0 z-50">
            <header className="flex justify-between items-center px-4 md:px-8 py-3 border-b border-[#8C1730]">
              {/* Logo */}
              <div className="flex items-center space-x-3">
                <img src={N} alt="Logo" className="h-13 w-auto" />
               <div className="flex items-baseline space-x-0.5">
              <h1 className="text-3xl font-medium text-white">E</h1>
              <h1 className="text-3xl font-bold text-white">-Doc</h1>
            </div>

              </div>
    
              {/* Full nav (desktop) */}
              <nav className="hidden md:flex space-x-4 font-semibold">
                {navItems.map((item) => (
                  <Link
                    key={item.path}
                    to={`/user/${item.path}`}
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
                  to="/user/profile"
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
                      to={`/user/${item.path}`}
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
                    to="/user/profile"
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
                    className="flex items-center justify-center px-3 py-2 cursor-pointer border border-[#8C1730] text-[#8C1730] rounded-full hover:bg-[#f3e2e6]"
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

export default UserLayout;





