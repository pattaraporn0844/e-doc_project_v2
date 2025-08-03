// import React from "react";
// import { Route, Routes } from "react-router-dom";

// // ------admin---------
// import AdminLayout from "../layouts/AdminLayout";

// import Home from "../pages/admin/Home";
// import Inbox from "../pages/admin/Inbox";
// import Sentbox from "../pages/admin/Sentbox";
// import Savedbox from "../pages/admin/Savedbox";
// import Contacts from "../pages/admin/Contacts";

// import FirstStepDoc from "../components/admin/FirstStepDoc";
// import SecondStepDoc from "../components/admin/SecondStepDoc";
// import ThirdStepDoc from "../components/admin/ThirdStepDoc";
// import List from "../components/admin/List";
// import DocumentSent from "../components/admin/DocumentSent";
// import DocumentSaved from "../components/admin/DocumentSaved";

// // ---------common-------
// import Profile from "../components/common/Profile";

// const AdminRoutes = () => {
//   return (
//     <AdminLayout>
//       <Routes>
//         <Route path="home" element={<Home />} />
//         <Route path="inbox" element={<Inbox />} />
//         <Route path="sentbox" element={<Sentbox />} />
//         <Route path="savedbox" element={<Savedbox />} />
//         <Route path="contacts" element={<Contacts />} />
//         <Route path="profile" element={<Profile />} />
//         <Route path="document/:id" element={<FirstStepDoc />} />
//         <Route path="step-two/:id" element={<SecondStepDoc />} />
//         <Route path="step-three/:id" element={<ThirdStepDoc />} />
//         <Route path="documentSent/:id" element={<DocumentSent />} />
//         <Route path="documentSaved/:id" element={<DocumentSaved />} />
//         <Route path="list" element={<List />} />
//       </Routes>
//     </AdminLayout>
//   );
// };

// export default AdminRoutes;





import React from "react";
import { Route, Routes } from "react-router-dom";
import AdminLayout from "../layouts/AdminLayout";

// Pages
import Home from "../pages/admin/Home";
import Inbox from "../pages/admin/Inbox";
import Sentbox from "../pages/admin/Sentbox";
import Savedbox from "../pages/admin/Savedbox";
import Contacts from "../pages/admin/Contacts";

import FirstStepDoc from "../components/admin/FirstStepDoc";
import SecondStepDoc from "../components/admin/SecondStepDoc";
import ThirdStepDoc from "../components/admin/ThirdStepDoc";
import List from "../components/admin/List";
import DocumentSent from "../components/admin/DocumentSent";
import DocumentSaved from "../components/admin/DocumentSaved";
import Profile from "../components/common/Profile";

const AdminRoutes = () => {
  return (
    <Routes>
      <Route path="/*" element={<AdminLayout />}>
        <Route path="home" element={<Home />} />
        <Route path="inbox" element={<Inbox />} />
        <Route path="sentbox" element={<Sentbox />} />
        <Route path="savedbox" element={<Savedbox />} />
        <Route path="contacts" element={<Contacts />} />
        <Route path="profile" element={<Profile />} />
        <Route path="document/:id" element={<FirstStepDoc />} />
        <Route path="step-two/:id" element={<SecondStepDoc />} />
        <Route path="step-three/:id" element={<ThirdStepDoc />} />
        <Route path="documentSent/:id" element={<DocumentSent />} />
        <Route path="documentSaved/:id" element={<DocumentSaved />} />
        <Route path="list" element={<List />} />
      </Route>
    </Routes>
  );
};

export default AdminRoutes;




// import React from "react";
// import { Route, Routes, Navigate } from "react-router-dom";

// // ------admin---------
// import AdminLayout from "../layouts/AdminLayout";


// import Home from "../pages/admin/Home";
// import Inbox from "../pages/admin/Inbox";
// import Sentbox from "../pages/admin/Sentbox";
// import Savedbox from "../pages/admin/Savedbox";
// import Contacts from "../pages/admin/Contacts";

// import FirstStepDoc from "../components/admin/FirstStepDoc"; // หน้ารายละเอียด
// import SecondStepDoc from "../components/admin/SecondStepDoc";
// import ThirdStepDoc from "../components/admin/ThirdStepDoc";
// import List from "../components/admin/List";
// //import DocumentViewer from "../components/admin/DocumentViewer";

// import DocumentSent from "../components/admin/DocumentSent";
// import DocumentSaved from "../components/admin/DocumentSaved";



// //---------common-------
// import Profile from "../components/common/Profile";


// const AdminRoutes = ({ user, setUser }) => {
//   // ✅ ใช้ localStorage โหลด role ตั้งแต่แรก
//   const role = user?.role || localStorage.getItem("role");

//   if (!role || role !== "admin") return <Navigate to="/login" />;

//   return (

//     <AdminLayout setUser={setUser}>
//       <Routes>


//         <Route path="/home" element={<Home />} />
//         <Route path="/inbox" element={<Inbox />} />
//         <Route path="/sentbox" element={<Sentbox />} />
//         <Route path="/savedbox" element={<Savedbox />} />
//         <Route path="/contacts" element={<Contacts />} />
//         <Route path="/profile" element={<Profile />} />
//         <Route path="/document/:id" element={<FirstStepDoc />} />
//         <Route path="/step-two/:id" element={<SecondStepDoc />} />
//         <Route path="/step-three/:id" element={<ThirdStepDoc />} />
       
//         <Route path="/documentSent/:id" element={<DocumentSent />} />
//         <Route path="/documentSaved/:id" element={<DocumentSaved />} />
//         <Route path="/list" element={<List />} />



//       </Routes>
//     </AdminLayout >



//   );
// }

// export default AdminRoutes;
