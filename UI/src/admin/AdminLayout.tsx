import { createContext, useEffect, useMemo, useState, useContext } from "react";
import { Outlet } from "react-router-dom";
import AdminSidebar from "./AdminSidebar";
import AdminHeader from "./AdminHeader";

export const AdminThemeContext = createContext(null);

export function useAdminTheme() {
  const context = ReactUseContextFallback();

  if (!context) {
    throw new Error("useAdminTheme must be used inside AdminLayout.");
  }

  return context;
}

function ReactUseContextFallback() {
  return useContext(AdminThemeContext);
}

function AdminLayout() {
  const [collapsed, setCollapsed] = useState(() => {
    return localStorage.getItem("lensstudio_admin_sidebar_collapsed") === "true";
  });

  const [mobileOpen, setMobileOpen] = useState(false);

  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem("lensstudio_admin_theme") === "dark";
  });

  const pageBg = darkMode ? "bg-[#111111]" : "bg-[#F6F5F1]";
  const heading = darkMode ? "text-white" : "text-[#22231F]";

  useEffect(() => {
    localStorage.setItem(
      "lensstudio_admin_sidebar_collapsed",
      String(collapsed)
    );
  }, [collapsed]);

  useEffect(() => {
    localStorage.setItem(
      "lensstudio_admin_theme",
      darkMode ? "dark" : "light"
    );
  }, [darkMode]);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
  }, [darkMode]);

  const themeValue = useMemo(
    () => ({
      darkMode,
      setDarkMode,
    }),
    [darkMode]
  );

  return (
    <AdminThemeContext.Provider value={themeValue}>
      <div className={`min-h-screen w-full transition-colors duration-300 ${pageBg} ${heading}`}>
        <AdminSidebar
          darkMode={darkMode}
        />

        <div className="min-h-screen w-full lg:pl-[260px]">
          <AdminHeader
            darkMode={darkMode}
            setDarkMode={setDarkMode}
            setMobileOpen={setMobileOpen}
          />
          <main className="w-full px-4 py-7 sm:px-7 xl:px-10 xl:py-9">
            <div className="w-full space-y-8">
                <Outlet />
            </div>
          </main>
        </div>
      </div>
    </AdminThemeContext.Provider>
  );
}

export default AdminLayout;