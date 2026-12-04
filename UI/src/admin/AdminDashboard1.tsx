
import { useMemo, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  CalendarDays,
  Images,
  Camera,
  CalendarCheck,
  Users,
  MessageSquare,
  Settings,
  Search,
  Bell,
  Menu,
  X,
  ChevronDown,
  ArrowUpRight,
  ArrowDownRight,
  TrendingUp,
  DollarSign,
  Clock,
  CheckCircle2,
  MoreHorizontal,
  Plus,
  Eye,
  Download,
  LogOut,
  ImagePlus,
  FileText,
  CircleHelp,
  Sun,
  Moon,
  Filter,
  BriefcaseBusiness,
  Star,
  Mail,
  MapPin,
  Phone,
  ExternalLink,
  ChevronRight,
  Sparkles,
  Activity,
  Wallet,
  CalendarClock,
  Heart,
} from "lucide-react";

const navigation = [
  { label: "Dashboard", path: "/admin/dashboard", icon: LayoutDashboard },
  { label: "Bookings", path: "/admin/bookings", icon: CalendarDays, count: 8 },
  { label: "Gallery", path: "/admin/gallery", icon: Images },
  { label: "Services", path: "/admin/services", icon: Camera },
  { label: "Events", path: "/admin/events", icon: CalendarCheck },
  { label: "Blogs", path: "/admin/blogs", icon: FileText },
  { label: "Customers", path: "/admin/customers", icon: Users },
  { label: "Messages", path: "/admin/messages", icon: MessageSquare, count: 4 },
];

const initialBookings = [
  {
    id: "LS-001",
    name: "Sophia Williams",
    email: "sophia@example.com",
    initials: "SW",
    service: "Wedding Photography",
    date: "Nov 12, 2026",
    amount: "$699",
    status: "Confirmed",
  },
  {
    id: "LS-002",
    name: "James Anderson",
    email: "james@example.com",
    initials: "JA",
    service: "Birthday Photography",
    date: "Nov 14, 2026",
    amount: "$349",
    status: "Pending",
  },
  {
    id: "LS-003",
    name: "Olivia Martin",
    email: "olivia@example.com",
    initials: "OM",
    service: "Portrait Photography",
    date: "Nov 16, 2026",
    amount: "$149",
    status: "Confirmed",
  },
  {
    id: "LS-004",
    name: "Noah Thompson",
    email: "noah@example.com",
    initials: "NT",
    service: "Family Photography",
    date: "Nov 18, 2026",
    amount: "$349",
    status: "Cancelled",
  },
  {
    id: "LS-005",
    name: "Emma Johnson",
    email: "emma@example.com",
    initials: "EJ",
    service: "Pre-Wedding Photography",
    date: "Nov 20, 2026",
    amount: "$699",
    status: "Pending",
  },
];

const stats = [
  {
    title: "Total Bookings",
    value: "248",
    change: "+12.8%",
    description: "Compared to last month",
    icon: CalendarCheck,
    color: "amber",
    positive: true,
  },
  {
    title: "Total Revenue",
    value: "$18,450",
    change: "+8.2%",
    description: "Compared to last month",
    icon: Wallet,
    color: "emerald",
    positive: true,
  },
  {
    title: "Total Customers",
    value: "186",
    change: "+15.4%",
    description: "Compared to last month",
    icon: Users,
    color: "blue",
    positive: true,
  },
  {
    title: "Pending Requests",
    value: "18",
    change: "-4.5%",
    description: "Compared to last month",
    icon: Clock,
    color: "orange",
    positive: false,
  },
];

const weeklyBookings = [
  { day: "Mon", bookings: 35, revenue: 45 },
  { day: "Tue", bookings: 58, revenue: 68 },
  { day: "Wed", bookings: 42, revenue: 52 },
  { day: "Thu", bookings: 78, revenue: 88 },
  { day: "Fri", bookings: 55, revenue: 62 },
  { day: "Sat", bookings: 95, revenue: 100 },
  { day: "Sun", bookings: 70, revenue: 76 },
];

const services = [
  { name: "Wedding", value: 68, color: "bg-amber-500" },
  { name: "Portrait", value: 45, color: "bg-emerald-500" },
  { name: "Events", value: 35, color: "bg-blue-500" },
  { name: "Family", value: 22, color: "bg-violet-500" },
];

const activities = [
  {
    icon: CalendarCheck,
    color: "text-emerald-600",
    bg: "bg-emerald-100",
    title: "New booking received",
    description: "Sophia booked Wedding Photography.",
    time: "10 minutes ago",
  },
  {
    icon: MessageSquare,
    color: "text-blue-600",
    bg: "bg-blue-100",
    title: "New customer message",
    description: "A customer sent a new enquiry.",
    time: "35 minutes ago",
  },
  {
    icon: CheckCircle2,
    color: "text-amber-600",
    bg: "bg-amber-100",
    title: "Booking confirmed",
    description: "Portrait Photography was confirmed.",
    time: "1 hour ago",
  },
  {
    icon: ImagePlus,
    color: "text-violet-600",
    bg: "bg-violet-100",
    title: "Gallery updated",
    description: "New wedding photos were uploaded.",
    time: "3 hours ago",
  },
];

const quickActions = [
  {
    title: "Add Booking",
    description: "Create a new booking",
    icon: CalendarCheck,
    path: "/admin/bookings",
  },
  {
    title: "Upload Photos",
    description: "Update your gallery",
    icon: ImagePlus,
    path: "/admin/gallery",
  },
  {
    title: "Create Blog",
    description: "Publish a new article",
    icon: FileText,
    path: "/admin/blogs",
  },
  {
    title: "Add Service",
    description: "Manage your services",
    icon: Camera,
    path: "/admin/services",
  },
];

function AdminDashboard1() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [bookingFilter, setBookingFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [chartPeriod, setChartPeriod] = useState("This Week");
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [bookings, setBookings] = useState(initialBookings);

  const filteredBookings = useMemo(() => {
    return bookings.filter((booking) => {
      const matchesStatus =
        bookingFilter === "All" || booking.status === bookingFilter;

      const matchesSearch =
        booking.name.toLowerCase().includes(search.toLowerCase()) ||
        booking.service.toLowerCase().includes(search.toLowerCase()) ||
        booking.id.toLowerCase().includes(search.toLowerCase());

      return matchesStatus && matchesSearch;
    });
  }, [bookings, bookingFilter, search]);

  const isDark = darkMode;

  const pageBg = isDark ? "bg-[#111111]" : "bg-[#F6F5F1]";
  const cardBg = isDark ? "bg-[#1C1C1C]" : "bg-white";
  const cardBorder = isDark ? "border-white/10" : "border-[#EAE8E1]";
  const heading = isDark ? "text-white" : "text-[#22231F]";
  const muted = isDark ? "text-gray-400" : "text-[#88877F]";
  const inputBg = isDark
    ? "bg-[#252525] border-white/10"
    : "bg-[#F8F8F6] border-[#EAE8E1]";
  const hoverBg = isDark ? "hover:bg-white/5" : "hover:bg-black/[0.03]";

  const updateBookingStatus = (id, status) => {
    setBookings((previous) =>
      previous.map((booking) =>
        booking.id === id ? { ...booking, status } : booking
      )
    );
  };

  const handleExport = () => {
    const headers = ["ID", "Customer", "Service", "Date", "Amount", "Status"];
    const rows = filteredBookings.map((booking) => [
      booking.id,
      booking.name,
      booking.service,
      booking.date,
      booking.amount,
      booking.status,
    ]);

    const csv = [headers, ...rows]
      .map((row) =>
        row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(",")
      )
      .join("\n");

    const file = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(file);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "lensstudio-bookings.csv";
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const showNotice = (message) => {
    window.alert(message);
  };

  return (
    <div className={`min-h-screen w-full transition-colors duration-300 ${pageBg} ${heading}`}>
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
          isDark
            ? "border-white/10 bg-[#191919]"
            : "border-[#EAE8E1] bg-white"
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
                            isActive
                              ? "bg-black/10 text-black"
                              : "bg-amber-400/15 text-amber-600"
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
              to="/admin/settings"
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3.5 py-3 text-[13px] font-semibold transition ${
                  isActive
                    ? "bg-amber-400 text-black"
                    : `${muted} ${hoverBg}`
                }`
              }
            >
              <Settings size={18} />
              Settings
            </NavLink>

            <Link
              to="/faq"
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
              to="/admin/gallery"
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
              <p className={`truncate text-xs font-bold ${heading}`}>
                Admin User
              </p>
              <p className={`truncate text-[10px] ${muted}`}>
                admin@lensstudio.demo
              </p>
            </div>
            <button
              type="button"
              title="Logout"
              onClick={() => showNotice("Connect your backend logout API here.")}
              className={`${muted} hover:text-amber-500`}
            >
              <LogOut size={17} />
            </button>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <div className="min-h-screen w-full lg:pl-[260px]">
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
                onClick={() => setDarkMode((value) => !value)}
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

        {/* Full-width dashboard sections */}
        <main className="w-full px-4 py-7 sm:px-7 xl:px-10 xl:py-9">
          <div className="w-full space-y-8">

            {/* Welcome */}
            <section className="relative isolate overflow-hidden rounded-[24px] bg-[#222018]">
              <img
                src="https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=1800"
                alt="Professional camera"
                className="absolute inset-0 -z-20 h-full w-full object-cover"
              />
              <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black via-black/85 to-black/30" />

              <div className="flex min-h-[255px] flex-col justify-between gap-6 p-7 sm:p-10 lg:flex-row lg:items-center">
                <div className="max-w-2xl">
                  <span className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-2 text-[10px] font-bold uppercase tracking-[2px] text-amber-400">
                    <Sparkles size={13} />
                    Your creative workspace
                  </span>
                  <h1 className="mt-5 text-3xl font-extrabold leading-tight text-white sm:text-4xl xl:text-5xl">
                    Welcome back to
                    <br />
                    <span className="text-amber-400">LensStudio.</span>
                  </h1>
                  <p className="mt-3 max-w-xl text-sm leading-7 text-gray-300">
                    Manage your photography business, organize your bookings,
                    and turn every special moment into a beautiful memory.
                  </p>
                </div>

                <div className="flex flex-wrap gap-3">
                  <Link
                    to="/admin/bookings"
                    className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-5 py-3.5 text-xs font-extrabold text-black transition hover:bg-amber-300"
                  >
                    <Plus size={17} />
                    Create Booking
                  </Link>
                  <Link
                    to="/admin/gallery"
                    className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-black/20 px-5 py-3.5 text-xs font-bold text-white transition hover:bg-white/10"
                  >
                    <Images size={17} />
                    Manage Gallery
                  </Link>
                </div>
              </div>
            </section>

            {/* Stats */}
            <section>
              <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h2 className={`text-lg font-extrabold ${heading}`}>
                    Business Overview
                  </h2>
                  <p className={`mt-1 text-xs ${muted}`}>
                    Monitor your studio performance and growth.
                  </p>
                </div>
                <span className={`text-xs ${muted}`}>
                  Last updated: November 10, 2026
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-4">
                {stats.map((stat) => {
                  const Icon = stat.icon;
                  const TrendIcon = stat.positive
                    ? ArrowUpRight
                    : ArrowDownRight;

                  const iconColors = {
                    amber: "bg-amber-100 text-amber-700",
                    emerald: "bg-emerald-100 text-emerald-700",
                    blue: "bg-blue-100 text-blue-700",
                    orange: "bg-orange-100 text-orange-700",
                  };

                  return (
                    <div
                      key={stat.title}
                      className={`rounded-2xl border p-5 transition hover:-translate-y-1 hover:shadow-lg ${cardBg} ${cardBorder}`}
                    >
                      <div className="flex items-center justify-between">
                        <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${iconColors[stat.color]}`}>
                          <Icon size={21} />
                        </div>
                        <button
                          type="button"
                          aria-label={`More about ${stat.title}`}
                          className={muted}
                        >
                          <MoreHorizontal size={20} />
                        </button>
                      </div>
                      <p className={`mt-5 text-xs font-medium ${muted}`}>
                        {stat.title}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
                        <h3 className={`text-3xl font-extrabold tracking-tight ${heading}`}>
                          {stat.value}
                        </h3>
                        <span className={`flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-bold ${
                          stat.positive
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-orange-100 text-orange-700"
                        }`}>
                          <TrendIcon size={13} />
                          {stat.change}
                        </span>
                      </div>
                      <p className={`mt-2 text-[10px] ${muted}`}>
                        {stat.description}
                      </p>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Analytics */}
            <section className="grid grid-cols-1 gap-5 2xl:grid-cols-3">
              <div className={`rounded-2xl border p-5 sm:p-7 2xl:col-span-2 ${cardBg} ${cardBorder}`}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className={`text-base font-extrabold ${heading}`}>
                      Booking Analytics
                    </h2>
                    <p className={`mt-1 text-xs ${muted}`}>
                      Your weekly booking performance
                    </p>
                  </div>
                  <select
                    value={chartPeriod}
                    onChange={(event) => setChartPeriod(event.target.value)}
                    className={`rounded-lg border px-3 py-2 text-xs outline-none ${inputBg} ${heading}`}
                  >
                    <option>This Week</option>
                    <option>This Month</option>
                    <option>This Year</option>
                  </select>
                </div>

                <div className="mt-8 grid grid-cols-2 gap-3 sm:flex sm:gap-8">
                  <div>
                    <p className={`text-[11px] ${muted}`}>Total bookings</p>
                    <p className={`mt-1 text-2xl font-extrabold ${heading}`}>
                      248
                    </p>
                  </div>
                  <div>
                    <p className={`text-[11px] ${muted}`}>Average per day</p>
                    <p className={`mt-1 text-2xl font-extrabold ${heading}`}>
                      35.4
                    </p>
                  </div>
                </div>

                <div className={`mt-8 flex h-56 items-end justify-between gap-3 border-b border-l px-2 pb-2 sm:gap-6 ${
                  isDark ? "border-white/10" : "border-[#EAE8E1]"
                }`}>
                  {weeklyBookings.map((item) => (
                    <div
                      key={item.day}
                      className="flex h-full flex-1 flex-col items-center justify-end gap-3"
                    >
                      <div className="flex h-full w-full items-end justify-center gap-1">
                        <div
                          title={`${item.bookings} bookings`}
                          style={{ height: `${item.bookings}%` }}
                          className="w-full max-w-7 rounded-t-md bg-amber-400"
                        />
                        <div
                          title={`${item.revenue} revenue index`}
                          style={{ height: `${item.revenue}%` }}
                          className={`hidden w-full max-w-7 rounded-t-md sm:block ${
                            isDark ? "bg-white/20" : "bg-[#D9D7CF]"
                          }`}
                        />
                      </div>
                      <span className={`text-[10px] ${muted}`}>
                        {item.day}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-5 flex flex-wrap gap-5 text-[10px]">
                  <span className={`flex items-center gap-2 ${muted}`}>
                    <span className="h-2.5 w-2.5 rounded-sm bg-amber-400" />
                    Bookings
                  </span>
                  <span className={`flex items-center gap-2 ${muted}`}>
                    <span className={`h-2.5 w-2.5 rounded-sm ${isDark ? "bg-white/20" : "bg-[#D9D7CF]"}`} />
                    Revenue index
                  </span>
                  <span className="ml-auto flex items-center gap-1 font-bold text-emerald-600">
                    <TrendingUp size={13} />
                    +18.6% growth
                  </span>
                </div>
              </div>

              {/* Service breakdown */}
              <div className={`rounded-2xl border p-5 sm:p-7 ${cardBg} ${cardBorder}`}>
                <h2 className={`text-base font-extrabold ${heading}`}>
                  Popular Services
                </h2>
                <p className={`mt-1 text-xs ${muted}`}>
                  Booking distribution by category
                </p>

                <div className="mt-8 space-y-6">
                  {services.map((service) => (
                    <div key={service.name}>
                      <div className="mb-2 flex justify-between text-xs">
                        <span className={muted}>{service.name}</span>
                        <span className={`font-bold ${heading}`}>
                          {service.value}%
                        </span>
                      </div>
                      <div className={`h-2 overflow-hidden rounded-full ${isDark ? "bg-white/10" : "bg-[#EFEEE9]"}`}>
                        <div
                          style={{ width: `${service.value}%` }}
                          className={`h-full rounded-full ${service.color}`}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <Link
                  to="/admin/services"
                  className="mt-8 flex items-center justify-center gap-2 rounded-xl border border-amber-400/40 py-3 text-xs font-bold text-amber-600 transition hover:bg-amber-400 hover:text-black"
                >
                  Manage Services <ArrowUpRight size={15} />
                </Link>
              </div>
            </section>

            {/* Bookings */}
            <section className={`overflow-hidden rounded-2xl border ${cardBg} ${cardBorder}`}>
              <div className="flex flex-col justify-between gap-4 border-b p-5 sm:flex-row sm:items-center sm:p-6" style={{ borderColor: isDark ? "rgba(255,255,255,0.1)" : "#EAE8E1" }}>
                <div>
                  <h2 className={`text-base font-extrabold ${heading}`}>
                    Recent Bookings
                  </h2>
                  <p className={`mt-1 text-xs ${muted}`}>
                    Manage customer reservations and requests
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className={`flex items-center gap-2 rounded-lg border px-3 py-2 md:hidden ${inputBg}`}>
                    <Search size={14} className={muted} />
                    <input
                      value={search}
                      onChange={(event) => setSearch(event.target.value)}
                      placeholder="Search..."
                      className={`w-28 bg-transparent text-xs outline-none ${heading}`}
                    />
                  </div>

                  <div className={`flex items-center gap-2 rounded-lg border px-3 py-2 ${inputBg}`}>
                    <Filter size={14} className={muted} />
                    <select
                      value={bookingFilter}
                      onChange={(event) => setBookingFilter(event.target.value)}
                      className={`bg-transparent text-xs outline-none ${heading}`}
                    >
                      <option value="All">All status</option>
                      <option value="Confirmed">Confirmed</option>
                      <option value="Pending">Pending</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </div>

                  <button
                    type="button"
                    onClick={handleExport}
                    className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold transition ${cardBorder} ${muted} ${hoverBg}`}
                  >
                    <Download size={14} />
                    Export
                  </button>

                  <Link
                    to="/admin/bookings"
                    className="flex items-center gap-2 rounded-lg bg-amber-400 px-4 py-2.5 text-xs font-extrabold text-black transition hover:bg-amber-300"
                  >
                    View all <ArrowUpRight size={14} />
                  </Link>
                </div>
              </div>

              <div className="w-full overflow-x-auto">
                <table className="w-full min-w-[800px] text-left">
                  <thead className={isDark ? "bg-white/[0.03]" : "bg-[#FAF9F6]"}>
                    <tr className={`text-[10px] font-bold uppercase tracking-wider ${muted}`}>
                      <th className="px-6 py-4">Customer</th>
                      <th className="px-5 py-4">Service</th>
                      <th className="px-5 py-4">Event date</th>
                      <th className="px-5 py-4">Amount</th>
                      <th className="px-5 py-4">Status</th>
                      <th className="px-6 py-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredBookings.length > 0 ? (
                      filteredBookings.map((booking) => (
                        <tr
                          key={booking.id}
                          className={`border-t transition ${isDark ? "border-white/5 hover:bg-white/[0.025]" : "border-[#F0EFEA] hover:bg-[#FAF9F6]"}`}
                        >
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className={`flex h-10 w-10 items-center justify-center rounded-full text-xs font-extrabold ${
                                isDark
                                  ? "bg-amber-400/15 text-amber-400"
                                  : "bg-amber-100 text-amber-800"
                              }`}>
                                {booking.initials}
                              </div>
                              <div>
                                <p className={`text-xs font-bold ${heading}`}>
                                  {booking.name}
                                </p>
                                <p className={`mt-1 text-[10px] ${muted}`}>
                                  {booking.email}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className={`px-5 py-4 text-xs ${muted}`}>
                            {booking.service}
                          </td>
                          <td className={`px-5 py-4 text-xs ${muted}`}>
                            {booking.date}
                          </td>
                          <td className={`px-5 py-4 text-xs font-bold ${heading}`}>
                            {booking.amount}
                          </td>
                          <td className="px-5 py-4">
                            <span className={`rounded-full px-2.5 py-1.5 text-[10px] font-bold ${
                              booking.status === "Confirmed"
                                ? "bg-emerald-100 text-emerald-700"
                                : booking.status === "Pending"
                                  ? "bg-amber-100 text-amber-700"
                                  : "bg-red-100 text-red-700"
                            }`}>
                              {booking.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <div className="flex items-center justify-end gap-2">
                              {booking.status === "Pending" && (
                                <button
                                  type="button"
                                  title="Confirm booking"
                                  onClick={() =>
                                    updateBookingStatus(booking.id, "Confirmed")
                                  }
                                  className="rounded-lg p-2 text-emerald-600 hover:bg-emerald-100"
                                >
                                  <CheckCircle2 size={16} />
                                </button>
                              )}
                              <Link
                                to="/admin/bookings"
                                title="View booking"
                                className={`rounded-lg p-2 ${muted} hover:text-amber-500`}
                              >
                                <Eye size={16} />
                              </Link>
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="6" className={`px-6 py-12 text-center text-xs ${muted}`}>
                          No bookings match your search.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              <div className={`flex items-center justify-between border-t px-6 py-4 text-[10px] ${cardBorder} ${muted}`}>
                <span>Showing {filteredBookings.length} records</span>
                <span>Demo booking data</span>
              </div>
            </section>

            {/* Activity and upcoming events */}
            <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
              <div className={`rounded-2xl border p-5 sm:p-6 ${cardBg} ${cardBorder}`}>
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className={`text-base font-extrabold ${heading}`}>
                      Recent Activity
                    </h2>
                    <p className={`mt-1 text-xs ${muted}`}>
                      Latest updates from your studio
                    </p>
                  </div>
                  <Activity size={20} className="text-amber-500" />
                </div>

                <div className="mt-6 space-y-5">
                  {activities.map((activity, index) => {
                    const Icon = activity.icon;
                    return (
                      <div key={activity.title} className="flex gap-3">
                        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${activity.bg} ${activity.color}`}>
                          <Icon size={18} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className={`text-xs font-bold ${heading}`}>
                            {activity.title}
                          </p>
                          <p className={`mt-1 text-[11px] ${muted}`}>
                            {activity.description}
                          </p>
                          <p className="mt-1.5 text-[10px] font-medium text-amber-600">
                            {activity.time}
                          </p>
                        </div>
                        {index === 0 && (
                          <span className="mt-1 h-2 w-2 rounded-full bg-amber-400" />
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className={`rounded-2xl border p-5 sm:p-6 ${cardBg} ${cardBorder}`}>
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className={`text-base font-extrabold ${heading}`}>
                      Upcoming Events
                    </h2>
                    <p className={`mt-1 text-xs ${muted}`}>
                      Your next photography sessions
                    </p>
                  </div>
                  <Link
                    to="/admin/events"
                    className="text-xs font-bold text-amber-600 hover:text-amber-500"
                  >
                    View all
                  </Link>
                </div>

                <div className="mt-6 space-y-3">
                  {[
                    {
                      day: "12",
                      month: "NOV",
                      title: "Wedding Photography",
                      client: "Sophia Williams",
                      time: "10:00 AM",
                    },
                    {
                      day: "14",
                      month: "NOV",
                      title: "Birthday Celebration",
                      client: "James Anderson",
                      time: "02:30 PM",
                    },
                    {
                      day: "16",
                      month: "NOV",
                      title: "Portrait Session",
                      client: "Olivia Martin",
                      time: "11:00 AM",
                    },
                  ].map((event) => (
                    <div
                      key={event.title}
                      className={`flex items-center gap-4 rounded-xl border p-3 ${cardBorder} ${hoverBg}`}
                    >
                      <div className={`flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-lg ${
                        isDark ? "bg-amber-400/10" : "bg-amber-50"
                      }`}>
                        <span className="text-lg font-extrabold text-amber-600">
                          {event.day}
                        </span>
                        <span className={`text-[8px] font-bold tracking-wider ${muted}`}>
                          {event.month}
                        </span>
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className={`truncate text-xs font-bold ${heading}`}>
                          {event.title}
                        </p>
                        <p className={`mt-1 text-[10px] ${muted}`}>
                          {event.client}
                        </p>
                      </div>
                      <span className={`text-[10px] ${muted}`}>
                        {event.time}
                      </span>
                    </div>
                  ))}
                </div>

                <Link
                  to="/admin/events"
                  className={`mt-4 flex items-center justify-center gap-2 rounded-xl border py-3 text-xs font-bold transition ${cardBorder} ${muted} hover:border-amber-400 hover:text-amber-600`}
                >
                  Manage events <ChevronRight size={15} />
                </Link>
              </div>
            </section>

            {/* Quick actions */}
            <section>
              <div className="mb-5">
                <h2 className={`text-base font-extrabold ${heading}`}>
                  Quick Actions
                </h2>
                <p className={`mt-1 text-xs ${muted}`}>
                  Frequently used studio management tools
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-4">
                {quickActions.map((action) => {
                  const Icon = action.icon;
                  return (
                    <Link
                      key={action.title}
                      to={action.path}
                      className={`group flex items-center gap-4 rounded-2xl border p-5 transition hover:-translate-y-1 hover:border-amber-400/50 hover:shadow-lg ${cardBg} ${cardBorder}`}
                    >
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700 transition group-hover:bg-amber-400 group-hover:text-black">
                        <Icon size={22} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className={`text-xs font-extrabold ${heading}`}>
                          {action.title}
                        </h3>
                        <p className={`mt-1 text-[10px] ${muted}`}>
                          {action.description}
                        </p>
                      </div>
                      <ArrowUpRight
                        size={17}
                        className="shrink-0 text-gray-400 transition group-hover:text-amber-500"
                      />
                    </Link>
                  );
                })}
              </div>
            </section>

            {/* Footer */}
            <footer className={`flex flex-col justify-between gap-2 border-t py-6 text-[10px] sm:flex-row sm:items-center ${cardBorder} ${muted}`}>
              <p>© 2026 LensStudio. All rights reserved.</p>
              <div className="flex flex-wrap gap-4">
                <Link to="/faq" className="hover:text-amber-600">
                  Help center
                </Link>
                <Link to="/contact" className="hover:text-amber-600">
                  Contact
                </Link>
                <Link to="/admin/settings" className="hover:text-amber-600">
                  Settings
                </Link>
              </div>
            </footer>
          </div>
        </main>
      </div>
    </div>
  );
}

export default AdminDashboard1;
