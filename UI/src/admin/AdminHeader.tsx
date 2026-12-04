
import { useState } from "react";
import {
  Menu,
  Search,
  Sun,
  Moon,
  Bell,
  ChevronDown,
  X,
} from "lucide-react";

export default function AdminHeader({darkMode, setDarkMode}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const handleThemeToggle = () =>{
      setDarkMode((prev) => !prev);
  }
  const isDark = darkMode;
  const [search, setSearch] = useState("");
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const cardBg = isDark ? "bg-[#1C1C1C]" : "bg-white";
  const cardBorder = isDark ? "border-white/10" : "border-[#EAE8E1]";
  const heading = isDark ? "text-white" : "text-[#22231F]";
  const muted = isDark ? "text-gray-400" : "text-[#88877F]";
  const inputBg = isDark
    ? "bg-[#252525] border-white/10"
    : "bg-[#F8F8F6] border-[#EAE8E1]";

  const showNotice = (message) => {
    window.alert(message);
  };
  return (
    <div>
            {/* Header */}
            <header
              className={`sticky top-0 z-30 border-b px-4 sm:px-7 xl:px-10 ${
                isDark
                  ? "border-white/10 bg-[#111111]/95"
                  : "border-[#EAE8E1] bg-[#F6F5F1]/95"
              } backdrop-blur-xl`}
            >
              <div className="flex h-[82px] w-full items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setSidebarOpen(true)}
                    className={`rounded-lg border p-2 lg:hidden ${cardBorder}`}
                  >
                    <Menu size={20} />
                  </button>
    
                  <div>
                    <p className={`hidden text-[10px] font-semibold uppercase tracking-[2px] sm:block ${muted}`}>
                      LensStudio / Workspace
                    </p>
                    <h2 className={`text-lg font-bold ${heading}`}>
                      Dashboard Overview
                    </h2>
                  </div>
                </div>
    
                <div className="flex items-center gap-2 sm:gap-4">
                  {/* Search */}
                  <div className={`hidden items-center gap-2 rounded-xl border px-3 py-2.5 md:flex ${inputBg}`}>
                    <Search size={16} className={muted} />
                    <input
                      type="search"
                      placeholder="Search bookings..."
                      value={search}
                      onChange={(event) => setSearch(event.target.value)}
                      className={`w-40 bg-transparent text-xs outline-none placeholder:text-gray-400 ${heading}`}
                    />
                  </div>
    
                  {/* Theme toggle */}
                  <button
                    type="button"
                    title={isDark ? "Switch to light mode" : "Switch to dark mode"}
                    onClick={() => handleThemeToggle((value) => !value)}
                    className={`rounded-xl border p-2.5 transition hover:border-amber-400 hover:text-amber-500 ${cardBorder} ${muted}`}
                  >
                    {isDark ? <Sun size={18} /> : <Moon size={18} />}
                  </button>
    
                  {/* Notifications */}
                  <div className="relative">
                    <button
                      type="button"
                      aria-label="Notifications"
                      onClick={() => setNotificationsOpen((value) => !value)}
                      className={`relative rounded-xl border p-2.5 transition hover:border-amber-400 ${cardBorder} ${muted}`}
                    >
                      <Bell size={18} />
                      <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-amber-500 ring-2 ring-white" />
                    </button>
    
                    {notificationsOpen && (
                      <div className={`absolute right-0 top-14 z-50 w-80 rounded-2xl border p-4 shadow-2xl ${cardBg} ${cardBorder}`}>
                        <div className="flex items-center justify-between">
                          <h3 className={`text-sm font-bold ${heading}`}>
                            Notifications
                          </h3>
                          <span className="rounded-full bg-amber-400/15 px-2 py-1 text-[10px] font-bold text-amber-600">
                            3 new
                          </span>
                        </div>
                        <div className="mt-4 space-y-3">
                          {activities.slice(0, 3).map((activity) => {
                            const Icon = activity.icon;
                            return (
                              <div key={activity.title} className="flex gap-3">
                                <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${activity.bg} ${activity.color}`}>
                                  <Icon size={16} />
                                </div>
                                <div>
                                  <p className={`text-xs font-semibold ${heading}`}>
                                    {activity.title}
                                  </p>
                                  <p className={`mt-1 text-[11px] ${muted}`}>
                                    {activity.time}
                                  </p>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
    
                  <div className={`hidden h-9 w-px sm:block ${isDark ? "bg-white/10" : "bg-[#E5E2D9]"}`} />
    
                  <button
                    type="button"
                    onClick={() => showNotice("Connect your admin profile page here.")}
                    className="flex items-center gap-2"
                  >
                    <img
                      src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100"
                      alt="Admin"
                      className="h-9 w-9 rounded-full object-cover ring-2 ring-amber-400/50"
                    />
                    <span className={`hidden text-xs font-bold sm:block ${heading}`}>
                      Admin
                    </span>
                    <ChevronDown size={14} className={muted} />
                  </button>
                </div>
              </div>
            </header>
          </div>
  );
}
