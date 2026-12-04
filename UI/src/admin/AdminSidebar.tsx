import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { AuthServices } from "./services/authService";
import {
  LayoutDashboard,
  CalendarDays,
  Images,
  Camera,
  CalendarCheck,
  Users,
  MessageSquare,
  FileText,
  X,
  Settings,
  CircleHelp,
  Sparkles,
  ArrowUpRight,
  LogOut,
  Info,
  Contact,
  FileQuestionMark,
  Home,
} from "lucide-react";

function AdminSidebar({ darkMode }) {
  const authService = new AuthServices();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const isDark = darkMode;

  const cardBorder = isDark ? "border-white/10" : "border-[#EAE8E1]";
  const heading = isDark ? "text-white" : "text-[#22231F]";
  const muted = isDark ? "text-gray-400" : "text-[#88877F]";
  const hoverBg = isDark ? "hover:bg-white/5" : "hover:bg-black/[0.03]";
  async function SessionLogOut() {
    try {
      await authService.logOut();
    } catch (error) {
      console.log("logout error :", error);
    } finally {
      console.log("it hit finally on sidebar menu");
      navigate("/admin/login", { replace: true });
    }
  }
  const navigation = [
    { label: "Dashboard", path: "/admin/dashboard", icon: LayoutDashboard },
    { label: "Home", path: "/admin/managehome", icon: Home },
    { label: "About", path: "/admin/manageAbout", icon: Info },
    { label: "Gallery", path: "/admin/managegallery", icon: Images },
    { label: "Events", path: "/admin/manageevents", icon: CalendarCheck },
    { label: "Blogs", path: "/admin/manageBlogs", icon: FileText },
    { label: "Services", path: "/admin/manageservices", icon: Camera },
    { label: "Contact", path: "/admin/managecontact", icon: Contact },
    { label: "FAQ", path: "/admin/managefaq", icon: FileQuestionMark },
    { label: "Bookings", path: "/admin/managebookings", icon: CalendarDays, count: 8 },
    { label: "Customers", path: "/admin/managecustomers", icon: Users },
    { label: "Messages", path: "/admin/menagemessages", icon: MessageSquare, count: 4 },
  ];

  return (
    <>
      {/* Mobile overlay */}
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col border-r transition-transform duration-300 ${
          isDark ? "border-white/10 bg-[#191919]" : "border-[#EAE8E1] bg-white"
        } ${sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}
      >
        {/* Brand */}
        <div className={`flex h-[82px] items-center justify-between border-b px-6 ${cardBorder}`}>
          <Link
            to="/admin/dashboard"
            className="flex items-center gap-3"
            onClick={() => setSidebarOpen(false)}
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-400 text-black">
              <Camera size={22} />
            </div>
            <div>
              <h1 className={`text-lg font-extrabold tracking-tight ${heading}`}>
                Lens<span className="text-amber-500">Studio</span>
              </h1>
              <p className={`text-[9px] font-semibold uppercase tracking-[3px] ${muted}`}>
                Admin workspace
              </p>
            </div>
          </Link>

          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className={`lg:hidden ${muted}`}
          >
            <X size={21} />
          </button>
        </div>

        {/* Navigation */}
        <div className="flex-1 overflow-y-auto px-4 py-7">
          <p className={`mb-4 px-3 text-[10px] font-bold uppercase tracking-[2px] ${muted}`}>
            Main menu
          </p>

          <nav className="space-y-1.5">
            {navigation.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === "/admin/dashboard"}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center justify-between rounded-xl px-3.5 py-3 text-[13px] font-semibold transition ${
                      isActive
                        ? "bg-amber-400 text-[#1C1C1C] shadow-sm shadow-amber-500/20"
                        : `${muted} ${hoverBg}`
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span className="flex items-center gap-3">
                        <Icon size={18} />
                        {item.label}
                      </span>

                      {item.count && (
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] ${
                            isActive ? "bg-black/10 text-black" : "bg-amber-400/15 text-amber-600"
                          }`}
                        >
                          {item.count}
                        </span>
                      )}
                    </>
                  )}
                </NavLink>
              );
            })}
          </nav>

          <p className={`mb-4 mt-9 px-3 text-[10px] font-bold uppercase tracking-[2px] ${muted}`}>
            Studio settings
          </p>

          <nav className="space-y-1.5">
            <NavLink
              to="/admin/managesettings"
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3.5 py-3 text-[13px] font-semibold transition ${
                  isActive ? "bg-amber-400 text-black" : `${muted} ${hoverBg}`
                }`
              }
            >
              <Settings size={18} />
              Settings
            </NavLink>

            <Link
              to="/admin/managehelpandsupport"
              className={`flex items-center gap-3 rounded-xl px-3.5 py-3 text-[13px] font-semibold transition ${muted} ${hoverBg}`}
            >
              <CircleHelp size={18} />
              Help & Support
            </Link>
          </nav>

          {/* Plan card */}
          <div className="mt-9 rounded-2xl bg-gradient-to-br from-[#29251B] to-[#171717] p-4 text-white">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-400 text-black">
              <Sparkles size={18} />
            </div>
            <h3 className="mt-4 text-sm font-bold">Your studio is growing!</h3>
            <p className="mt-1 text-xs leading-5 text-gray-400">
              Keep your portfolio updated and deliver memorable experiences.
            </p>
            <Link
              to="/admin/managegallery"
              className="mt-4 inline-flex items-center gap-2 text-xs font-bold text-amber-400"
            >
              Manage gallery <ArrowUpRight size={14} />
            </Link>
          </div>
        </div>

        {/* Profile */}
        <div className={`border-t p-4 ${cardBorder}`}>
          <div className="flex items-center gap-3">
            <img
              src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100"
              alt="Admin profile"
              className="h-10 w-10 rounded-full object-cover"
            />
            <div className="min-w-0 flex-1">
              <p className={`truncate text-xs font-bold ${heading}`}>Admin User</p>
              <p className={`truncate text-[10px] ${muted}`}>admin@lensstudio.demo</p>
            </div>
            <button
              type="button"
              title="Logout"
              onClick={() => SessionLogOut()}
              className={`${muted} hover:text-amber-500`}
            >
              <LogOut size={17} />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
export default AdminSidebar;
