import { Routes, Route, Navigate } from "react-router-dom";
import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./AdminDashboard";
import ProtectedAdminRoute from "./ProtectedAdminRoute";
import ManageAbout from "./pages/ManageAbout";
import AdminLayout from "./AdminLayout";
import AdminDashboard1 from "./AdminDashboard1";
import ManageGallery from "./pages/ManageGallery";
import ManageEvents from "./pages/ManageEvents";
import ManageBlogs from "./pages/ManageBlogs";
import ManageServices from "./pages/ManageServices";
import ManageContact from "./pages/ManageContact";
import ManageFAQ from "./pages/ManageFAQ";
import ManageBookings from "./pages/ManageBookings";
import ManageCustomers from "./pages/ManageCustomers";
import MenageMessages from "./pages/ManageMessages";
import ManageSettings from "./pages/ManageSettings";
import HelpSupport from "./pages/ManageSupportAndHelp";
import ManageHome from "./pages/ManageHome";

const AdminRoutes = () => {
  return (
    <Routes>
      {/* Admin Login */}
      <Route path="login" element={<AdminLogin />} />
      <Route element={<AdminLayout />}>
        {/* Protected admin pages */}
        <Route element={<ProtectedAdminRoute />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="managehome" element={<ManageHome />} />
          <Route path="manageAbout" element={<ManageAbout />} />
          <Route path="manageGallery" element={<ManageGallery />} />
          <Route path="manageevents" element={<ManageEvents />} />
          <Route path="manageblogs" element={<ManageBlogs />} />
          <Route path="manageservices" element={<ManageServices />} />
          <Route path="managecontact" element={<ManageContact />} />
          <Route path="managefaq" element={<ManageFAQ />} />
          <Route path="managebookings" element={<ManageBookings />} />
          <Route path="managecustomers" element={<ManageCustomers />} />
          <Route path="menagemessages" element={<MenageMessages />} />
          <Route path="managesettings" element={<ManageSettings />} />
          <Route path="managehelpandsupport" element={<HelpSupport />} />
        </Route>
      </Route>
      <Route path="dashboard1" element={<AdminDashboard1 />} />
    </Routes>
  );
};

export default AdminRoutes;
