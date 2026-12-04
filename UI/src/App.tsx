import { BrowserRouter, Routes, Route } from "react-router-dom";
import PublicRoutes from "./website/PublicRoutes";
import AdminRoutes from "./admin/AdminRoute";
function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="*" element={<PublicRoutes />} />
        <Route path="admin/*" element={<AdminRoutes />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;