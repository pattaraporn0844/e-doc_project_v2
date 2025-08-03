import React from "react";
import { Route, Routes, Navigate } from "react-router-dom";

// ------user---------
import UserLayout from "../layouts/UserLayout";


import Home from "../pages/user/Home";
import Inbox from "../pages/user/Inbox";
import DocumentViewer from "../components/user/DocumentViewer";



//---------common-------
import Profile from "../components/common/Profile";


const UserRoutes = ({ setUser }) => {
  return (
    <Routes>
      <Route path="/" element={<UserLayout setUser={setUser} />}>
        <Route path="home" element={<Home />} />
        <Route path="inbox" element={<Inbox />} />
        <Route path="profile" element={<Profile />} />
        <Route path="document/:id" element={<DocumentViewer />} />
      </Route>
    </Routes>
  );
};

export default UserRoutes;