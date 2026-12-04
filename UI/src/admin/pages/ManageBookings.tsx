
import { useEffect, useMemo, useState } from "react";
import { useOutletContext } from "react-router-dom";
import {
  CalendarDays,
  Search,
  Eye,
  Pencil,
  Trash2,
  X,
  CheckCircle2,
  Clock,
  XCircle,
  Users,
  DollarSign,
  Download,
  Filter,
  Phone,
  Mail,
  MapPin,
  Camera,
  FileText,
  ChevronLeft,
  ChevronRight,
  Save,
} from "lucide-react";

const STORAGE_KEY = "lensstudio_admin_bookings";

const initialBookings = [
  {
    id: "LS-1001",
    customer: "Aarav Sharma",
    email: "aarav@example.com",
    phone: "+977 9800000001",
    service: "Wedding Photography",
    package: "Premium",
    date: "2026-11-20",
    time: "10:00",
    venue: "Kathmandu, Nepal",
    guests: 250,
    duration: "8 Hours",
    price: 699,
    status: "Confirmed",
    payment: "Paid",
    notes: "Outdoor wedding ceremony. Two photographers requested.",
    createdAt: "2026-11-05",
  },
  {
    id: "LS-1002",
    customer: "Priya Thapa",
    email: "priya@example.com",
    phone: "+977 9800000002",
    service: "Birthday Photography",
    package: "Essential",
    date: "2026-11-18",
    time: "14:00",
    venue: "Lalitpur, Nepal",
    guests: 50,
    duration: "2 Hours",
    price: 149,
    status: "Pending",
    payment: "Unpaid",
    notes: "First birthday party.",
    createdAt: "2026-11-07",
  },
  {
    id: "LS-1003",
    customer: "Rohan Karki",
    email: "rohan@example.com",
    phone: "+977 9800000003",
    service: "Portrait Photography",
    package: "Professional",
    date: "2026-11-22",
    time: "09:00",
    venue: "LensStudio, Kathmandu",
    guests: 1,
    duration: "4 Hours",
    price: 349,
    status: "Confirmed",
    payment: "Paid",
    notes: "Professional portfolio photographs.",
    createdAt: "2026-11-08",
  },
  {
    id: "LS-1004",
    customer: "Sita Adhikari",
    email: "sita@example.com",
    phone: "+977 9800000004",
    service: "Pre-Wedding Photography",
    package: "Premium",
    date: "2026-11-25",
    time: "07:00",
    venue: "Pokhara, Nepal",
    guests: 2,
    duration: "8 Hours",
    price: 699,
    status: "Pending",
    payment: "Unpaid",
    notes: "Outdoor session near Phewa Lake.",
    createdAt: "2026-11-09",
  },
  {
    id: "LS-1005",
    customer: "Bibek Gurung",
    email: "bibek@example.com",
    phone: "+977 9800000005",
    service: "Corporate Event Photography",
    package: "Professional",
    date: "2026-11-15",
    time: "11:00",
    venue: "Hotel Kathmandu",
    guests: 120,
    duration: "4 Hours",
    price: 349,
    status: "Completed",
    payment: "Paid",
    notes: "Annual company event.",
    createdAt: "2026-11-01",
  },
  {
    id: "LS-1006",
    customer: "Nisha Rai",
    email: "nisha@example.com",
    phone: "+977 9800000006",
    service: "Family Photography",
    package: "Essential",
    date: "2026-11-28",
    time: "15:00",
    venue: "Bhaktapur, Nepal",
    guests: 6,
    duration: "2 Hours",
    price: 149,
    status: "Cancelled",
    payment: "Refunded",
    notes: "Customer requested cancellation.",
    createdAt: "2026-11-10",
  },
];

const statusOptions = [
  "Pending",
  "Confirmed",
  "Completed",
  "Cancelled",
];

const paymentOptions = [
  "Unpaid",
  "Paid",
  "Refunded",
];

function readBookings() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : initialBookings;
  } catch {
    return initialBookings;
  }
}

const formatDate = (date) => {
  if (!date) return "—";

  return new Date(`${date}T00:00:00`).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const currency = (amount) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);

const statusStyles = {
  Pending: "bg-orange-500/10 text-orange-500",
  Confirmed: "bg-blue-500/10 text-blue-500",
  Completed: "bg-emerald-500/10 text-emerald-500",
  Cancelled: "bg-red-500/10 text-red-500",
};

const paymentStyles = {
  Paid: "bg-emerald-500/10 text-emerald-500",
  Unpaid: "bg-orange-500/10 text-orange-500",
  Refunded: "bg-purple-500/10 text-purple-500",
};

export default function ManageBookings() {
  const outletContext = useOutletContext();
  const darkMode = outletContext?.darkMode ?? false;

  const [bookings, setBookings] = useState(readBookings);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [paymentFilter, setPaymentFilter] = useState("All");
  const [serviceFilter, setServiceFilter] = useState("All");
  const [dateFilter, setDateFilter] = useState("");
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [editingBooking, setEditingBooking] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [message, setMessage] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(8);

  const isDark = darkMode;

  const card = isDark
    ? "border-white/10 bg-[#1C1C1C]"
    : "border-[#EAE8E1] bg-white";

  const cardBorder = isDark
    ? "border-white/10"
    : "border-[#EAE8E1]";

  const heading = isDark ? "text-white" : "text-[#22231F]";
  const muted = isDark ? "text-gray-400" : "text-[#88877F]";

  const inputClass = `w-full rounded-xl border px-4 py-3 text-sm outline-none transition focus:border-amber-400 focus:ring-2 focus:ring-amber-400/10 ${
    isDark
      ? "border-white/10 bg-[#252525] text-white placeholder:text-gray-500"
      : "border-[#EAE8E1] bg-[#FAFAF8] text-[#22231F] placeholder:text-gray-400"
  }`;

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
  }, [bookings]);

  const services = useMemo(
    () => [...new Set(bookings.map((booking) => booking.service))],
    [bookings]
  );

  const filteredBookings = useMemo(() => {
    return bookings
      .filter((booking) => {
        const searchText = search.toLowerCase();

        const searchMatch = [
          booking.id,
          booking.customer,
          booking.email,
          booking.phone,
          booking.service,
        ].some((value) =>
          String(value || "").toLowerCase().includes(searchText)
        );

        const statusMatch =
          statusFilter === "All" || booking.status === statusFilter;

        const paymentMatch =
          paymentFilter === "All" || booking.payment === paymentFilter;

        const serviceMatch =
          serviceFilter === "All" || booking.service === serviceFilter;

        const dateMatch =
          !dateFilter || booking.date === dateFilter;

        return (
          searchMatch &&
          statusMatch &&
          paymentMatch &&
          serviceMatch &&
          dateMatch
        );
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [
    bookings,
    search,
    statusFilter,
    paymentFilter,
    serviceFilter,
    dateFilter,
  ]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredBookings.length / pageSize)
  );

  const safePage = Math.min(currentPage, totalPages);

  const paginatedBookings = filteredBookings.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize
  );

  const stats = [
    {
      label: "Total Bookings",
      value: bookings.length,
      icon: CalendarDays,
      color: "text-blue-500",
      bg: "bg-blue-500/10",
    },
    {
      label: "Pending",
      value: bookings.filter((b) => b.status === "Pending").length,
      icon: Clock,
      color: "text-orange-500",
      bg: "bg-orange-500/10",
    },
    {
      label: "Confirmed",
      value: bookings.filter((b) => b.status === "Confirmed").length,
      icon: CheckCircle2,
      color: "text-emerald-500",
      bg: "bg-emerald-500/10",
    },
    {
      label: "Revenue Received",
      value: currency(
        bookings
          .filter((b) => b.payment === "Paid")
          .reduce((sum, b) => sum + Number(b.price || 0), 0)
      ),
      icon: DollarSign,
      color: "text-amber-500",
      bg: "bg-amber-500/10",
    },
  ];

  const notify = (text) => {
    setMessage(text);
    window.setTimeout(() => setMessage(""), 3000);
  };

  const updateBooking = (id, changes) => {
    setBookings((previous) =>
      previous.map((booking) =>
        booking.id === id
          ? { ...booking, ...changes }
          : booking
      )
    );

    setSelectedBooking((previous) =>
      previous?.id === id ? { ...previous, ...changes } : previous
    );
  };

  const handleStatusChange = (id, status) => {
    updateBooking(id, { status });
    notify(`Booking status changed to ${status}.`);
  };

  const handlePaymentChange = (id, payment) => {
    updateBooking(id, { payment });
    notify(`Payment status changed to ${payment}.`);
  };

  const openDetails = (booking) => {
    setSelectedBooking(booking);
    setShowDetailsModal(true);
  };

  const openEdit = (booking) => {
    setEditingBooking({ ...booking });
    setShowEditModal(true);
  };

  const handleEditSubmit = (e) => {
    e.preventDefault();

    if (
      !editingBooking.customer.trim() ||
      !editingBooking.email.trim() ||
      !editingBooking.phone.trim() ||
      !editingBooking.date ||
      !editingBooking.service.trim()
    ) {
      notify("Please complete all required fields.");
      return;
    }

    setBookings((previous) =>
      previous.map((booking) =>
        booking.id === editingBooking.id ? editingBooking : booking
      )
    );

    if (selectedBooking?.id === editingBooking.id) {
      setSelectedBooking(editingBooking);
    }

    setShowEditModal(false);
    setEditingBooking(null);
    notify("Booking updated successfully.");
  };

  const deleteBooking = (id) => {
    if (!window.confirm("Are you sure you want to delete this booking?")) {
      return;
    }

    setBookings((previous) =>
      previous.filter((booking) => booking.id !== id)
    );

    setShowDetailsModal(false);
    setSelectedBooking(null);
    notify("Booking deleted successfully.");
  };

  const clearFilters = () => {
    setSearch("");
    setStatusFilter("All");
    setPaymentFilter("All");
    setServiceFilter("All");
    setDateFilter("");
    setCurrentPage(1);
  };

  const exportBookings = () => {
    const headers = [
      "Booking ID",
      "Customer",
      "Email",
      "Phone",
      "Service",
      "Package",
      "Event Date",
      "Event Time",
      "Venue",
      "Guests",
      "Price USD",
      "Booking Status",
      "Payment Status",
    ];

    const rows = filteredBookings.map((b) => [
      b.id,
      b.customer,
      b.email,
      b.phone,
      b.service,
      b.package,
      b.date,
      b.time,
      b.venue,
      b.guests,
      b.price,
      b.status,
      b.payment,
    ]);

    const csv = [headers, ...rows]
      .map((row) =>
        row
          .map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`)
          .join(",")
      )
      .join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "lensstudio-bookings.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  const ModalShell = ({ title, subtitle, onClose, children }) => (
    <div className="fixed inset-0 z-[110] flex items-center justify-center overflow-y-auto bg-black/75 p-3 backdrop-blur-sm sm:p-6">
      <div className={`my-auto w-full max-w-2xl overflow-hidden rounded-2xl border shadow-2xl ${card}`}>
        <div className={`flex items-center justify-between border-b p-5 ${cardBorder}`}>
          <div>
            <h2 className={`text-xl font-bold ${heading}`}>{title}</h2>
            <p className={`mt-1 text-sm ${muted}`}>{subtitle}</p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className={`rounded-lg p-2 transition hover:bg-red-500/10 hover:text-red-500 ${muted}`}
          >
            <X size={21} />
          </button>
        </div>

        {children}
      </div>
    </div>
  );

  return (
    <div className={`min-h-screen ${heading}`}>
      {/* Page Header */}
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-amber-500">
            <CalendarDays size={17} />
            Booking Management
          </div>

          <h1 className="text-2xl font-bold sm:text-3xl">
            Manage Bookings
          </h1>

          <p className={`mt-2 text-sm ${muted}`}>
            Review customer requests, manage bookings, and track payments.
          </p>
        </div>

        <button
          onClick={exportBookings}
          className="flex items-center justify-center gap-2 rounded-xl bg-amber-400 px-5 py-3 text-sm font-bold text-black transition hover:bg-amber-300"
        >
          <Download size={17} />
          Export Bookings
        </button>
      </div>

      {/* Feedback */}
      {message && (
        <div className="mb-6 flex items-center gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-500">
          <CheckCircle2 size={18} />
          {message}
        </div>
      )}

      {/* Statistics */}
      <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className={`rounded-2xl border p-5 ${card}`}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className={`text-sm ${muted}`}>{stat.label}</p>
                  <h3 className="mt-2 truncate text-2xl font-bold sm:text-3xl">
                    {stat.value}
                  </h3>
                </div>

                <div className={`shrink-0 rounded-xl p-3 ${stat.bg} ${stat.color}`}>
                  <Icon size={23} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Filters */}
      <div className={`mb-6 rounded-2xl border p-4 sm:p-5 ${card}`}>
        <div className="mb-4 flex items-center gap-2">
          <Filter size={17} className="text-amber-500" />
          <h2 className="text-sm font-bold">Filter Bookings</h2>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
          <div className="relative xl:col-span-2">
            <Search
              size={18}
              className={`absolute left-4 top-1/2 -translate-y-1/2 ${muted}`}
            />

            <input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search customer, ID, email..."
              className={`${inputClass} pl-11`}
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setCurrentPage(1);
            }}
            className={inputClass}
          >
            <option value="All">All Booking Status</option>
            {statusOptions.map((status) => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>

          <select
            value={paymentFilter}
            onChange={(e) => {
              setPaymentFilter(e.target.value);
              setCurrentPage(1);
            }}
            className={inputClass}
          >
            <option value="All">All Payment Status</option>
            {paymentOptions.map((payment) => (
              <option key={payment} value={payment}>{payment}</option>
            ))}
          </select>

          <select
            value={serviceFilter}
            onChange={(e) => {
              setServiceFilter(e.target.value);
              setCurrentPage(1);
            }}
            className={inputClass}
          >
            <option value="All">All Services</option>
            {services.map((service) => (
              <option key={service} value={service}>{service}</option>
            ))}
          </select>
        </div>

        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-[1fr_auto_auto]">
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => {
              setDateFilter(e.target.value);
              setCurrentPage(1);
            }}
            className={inputClass}
          />

          <button
            onClick={clearFilters}
            className={`rounded-xl border px-4 py-3 text-sm font-semibold transition hover:border-amber-400 ${cardBorder}`}
          >
            Clear Filters
          </button>

          <div className={`flex items-center justify-center rounded-xl px-4 py-3 text-sm ${isDark ? "bg-white/5" : "bg-[#F5F4EF]"} ${muted}`}>
            {filteredBookings.length} booking(s) found
          </div>
        </div>
      </div>

      {/* Bookings Table */}
      <div className={`overflow-hidden rounded-2xl border ${card}`}>
        <div className={`flex flex-col justify-between gap-3 border-b p-5 sm:flex-row sm:items-center ${cardBorder}`}>
          <div>
            <h2 className="text-lg font-bold">Booking Records</h2>
            <p className={`mt-1 text-xs ${muted}`}>
              Manage all customer photography bookings.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className={`text-xs ${muted}`}>Rows per page</span>

            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setCurrentPage(1);
              }}
              className={`rounded-lg border px-3 py-2 text-sm outline-none ${cardBorder} ${isDark ? "bg-[#252525]" : "bg-[#FAFAF8]"}`}
            >
              <option value={5}>5</option>
              <option value={8}>8</option>
              <option value={15}>15</option>
              <option value={25}>25</option>
            </select>
          </div>
        </div>

        {filteredBookings.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <CalendarDays size={42} className={`mx-auto ${muted}`} />
            <h3 className="mt-4 font-bold">No bookings found</h3>
            <p className={`mt-2 text-sm ${muted}`}>
              Try adjusting your search or filters.
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1050px] text-left">
                <thead className={isDark ? "bg-white/5" : "bg-[#F8F7F3]"}>
                  <tr className={`text-xs uppercase tracking-wider ${muted}`}>
                    <th className="px-5 py-4 font-bold">Booking / Customer</th>
                    <th className="px-5 py-4 font-bold">Service</th>
                    <th className="px-5 py-4 font-bold">Event Date</th>
                    <th className="px-5 py-4 font-bold">Amount</th>
                    <th className="px-5 py-4 font-bold">Booking Status</th>
                    <th className="px-5 py-4 font-bold">Payment</th>
                    <th className="px-5 py-4 text-right font-bold">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {paginatedBookings.map((booking) => (
                    <tr
                      key={booking.id}
                      className={`border-t transition hover:bg-amber-400/[0.03] ${cardBorder}`}
                    >
                      <td className="px-5 py-4">
                        <p className="text-sm font-bold">{booking.customer}</p>
                        <p className={`mt-1 text-xs ${muted}`}>
                          {booking.id}
                        </p>
                        <p className={`mt-1 text-xs ${muted}`}>
                          {booking.email}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <p className="text-sm font-semibold">
                          {booking.service}
                        </p>
                        <p className={`mt-1 text-xs ${muted}`}>
                          {booking.package} Package
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <p className="text-sm font-semibold">
                          {formatDate(booking.date)}
                        </p>
                        <p className={`mt-1 text-xs ${muted}`}>
                          {booking.time}
                        </p>
                      </td>

                      <td className="px-5 py-4 text-sm font-bold">
                        {currency(booking.price)}
                      </td>

                      <td className="px-5 py-4">
                        <select
                          value={booking.status}
                          onChange={(e) =>
                            handleStatusChange(booking.id, e.target.value)
                          }
                          className={`rounded-full border-0 px-3 py-2 text-xs font-bold outline-none ${statusStyles[booking.status] || ""}`}
                        >
                          {statusOptions.map((status) => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          ))}
                        </select>
                      </td>

                      <td className="px-5 py-4">
                        <select
                          value={booking.payment}
                          onChange={(e) =>
                            handlePaymentChange(booking.id, e.target.value)
                          }
                          className={`rounded-full border-0 px-3 py-2 text-xs font-bold outline-none ${paymentStyles[booking.payment] || ""}`}
                        >
                          {paymentOptions.map((payment) => (
                            <option key={payment} value={payment}>
                              {payment}
                            </option>
                          ))}
                        </select>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => openDetails(booking)}
                            title="View details"
                            className={`rounded-lg border p-2 transition hover:border-amber-400 hover:text-amber-500 ${cardBorder}`}
                          >
                            <Eye size={16} />
                          </button>

                          <button
                            onClick={() => openEdit(booking)}
                            title="Edit booking"
                            className="rounded-lg border border-blue-500/20 p-2 text-blue-500 transition hover:bg-blue-500/10"
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            onClick={() => deleteBooking(booking.id)}
                            title="Delete booking"
                            className="rounded-lg border border-red-500/20 p-2 text-red-500 transition hover:bg-red-500/10"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className={`flex flex-col justify-between gap-3 border-t px-5 py-4 sm:flex-row sm:items-center ${cardBorder}`}>
              <p className={`text-xs ${muted}`}>
                Showing{" "}
                {(safePage - 1) * pageSize + 1}–{" "}
                {Math.min(safePage * pageSize, filteredBookings.length)} of{" "}
                {filteredBookings.length} bookings
              </p>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={safePage === 1}
                  className={`rounded-lg border p-2 disabled:cursor-not-allowed disabled:opacity-30 ${cardBorder}`}
                >
                  <ChevronLeft size={17} />
                </button>

                <span className="px-2 text-sm font-semibold">
                  {safePage} / {totalPages}
                </span>

                <button
                  onClick={() =>
                    setCurrentPage((p) => Math.min(totalPages, p + 1))
                  }
                  disabled={safePage === totalPages}
                  className={`rounded-lg border p-2 disabled:cursor-not-allowed disabled:opacity-30 ${cardBorder}`}
                >
                  <ChevronRight size={17} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Booking Details Modal */}
      {showDetailsModal && selectedBooking && (
        <ModalShell
          title="Booking Details"
          subtitle={`Booking reference: ${selectedBooking.id}`}
          onClose={() => setShowDetailsModal(false)}
        >
          <div className="space-y-6 p-5 sm:p-6">
            <div className="flex flex-wrap gap-2">
              <span className={`rounded-full px-3 py-1.5 text-xs font-bold ${statusStyles[selectedBooking.status]}`}>
                {selectedBooking.status}
              </span>
              <span className={`rounded-full px-3 py-1.5 text-xs font-bold ${paymentStyles[selectedBooking.payment]}`}>
                {selectedBooking.payment}
              </span>
            </div>

            <div>
              <h3 className="mb-3 text-sm font-bold text-amber-500">
                Customer Information
              </h3>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <DetailItem label="Customer Name" value={selectedBooking.customer} />
                <DetailItem label="Email Address" value={selectedBooking.email} />
                <DetailItem label="Phone Number" value={selectedBooking.phone} />
                <DetailItem label="Booking ID" value={selectedBooking.id} />
              </div>
            </div>

            <div className={`border-t pt-5 ${cardBorder}`}>
              <h3 className="mb-3 text-sm font-bold text-amber-500">
                Event Information
              </h3>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <DetailItem label="Photography Service" value={selectedBooking.service} />
                <DetailItem label="Selected Package" value={selectedBooking.package} />
                <DetailItem label="Event Date" value={formatDate(selectedBooking.date)} />
                <DetailItem label="Event Time" value={selectedBooking.time} />
                <DetailItem label="Duration" value={selectedBooking.duration} />
                <DetailItem label="Number of Guests" value={selectedBooking.guests} />
                <DetailItem label="Venue" value={selectedBooking.venue} />
                <DetailItem label="Booking Amount" value={currency(selectedBooking.price)} />
                <DetailItem label="Booking Created" value={formatDate(selectedBooking.createdAt)} />
              </div>
            </div>

            <div className={`border-t pt-5 ${cardBorder}`}>
              <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-amber-500">
                <FileText size={17} />
                Additional Requests
              </h3>

              <p className={`rounded-xl p-4 text-sm leading-6 ${isDark ? "bg-white/5" : "bg-[#F8F7F3]"}`}>
                {selectedBooking.notes || "No additional requests."}
              </p>
            </div>

            <div className={`flex flex-col gap-3 border-t pt-5 sm:flex-row ${cardBorder}`}>
              <button
                onClick={() => {
                  setShowDetailsModal(false);
                  openEdit(selectedBooking);
                }}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-amber-400 px-4 py-3 text-sm font-bold text-black hover:bg-amber-300"
              >
                <Pencil size={17} />
                Edit Booking
              </button>

              <button
                onClick={() => deleteBooking(selectedBooking.id)}
                className="flex items-center justify-center gap-2 rounded-xl border border-red-500/20 px-4 py-3 text-sm font-semibold text-red-500 hover:bg-red-500/10"
              >
                <Trash2 size={17} />
                Delete
              </button>
            </div>
          </div>
        </ModalShell>
      )}

      {/* Edit Booking Modal */}
      {showEditModal && editingBooking && (
        <ModalShell
          title="Edit Booking"
          subtitle={`Update booking ${editingBooking.id}`}
          onClose={() => setShowEditModal(false)}
        >
          <form onSubmit={handleEditSubmit} className="space-y-4 p-5 sm:p-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField label="Customer Name *">
                <input
                  required
                  value={editingBooking.customer}
                  onChange={(e) =>
                    setEditingBooking({
                      ...editingBooking,
                      customer: e.target.value,
                    })
                  }
                  className={inputClass}
                />
              </FormField>

              <FormField label="Email Address *">
                <input
                  type="email"
                  required
                  value={editingBooking.email}
                  onChange={(e) =>
                    setEditingBooking({
                      ...editingBooking,
                      email: e.target.value,
                    })
                  }
                  className={inputClass}
                />
              </FormField>

              <FormField label="Phone Number *">
                <input
                  required
                  value={editingBooking.phone}
                  onChange={(e) =>
                    setEditingBooking({
                      ...editingBooking,
                      phone: e.target.value,
                    })
                  }
                  className={inputClass}
                />
              </FormField>

              <FormField label="Photography Service *">
                <input
                  required
                  value={editingBooking.service}
                  onChange={(e) =>
                    setEditingBooking({
                      ...editingBooking,
                      service: e.target.value,
                    })
                  }
                  className={inputClass}
                />
              </FormField>

              <FormField label="Package">
                <select
                  value={editingBooking.package}
                  onChange={(e) =>
                    setEditingBooking({
                      ...editingBooking,
                      package: e.target.value,
                    })
                  }
                  className={inputClass}
                >
                  <option>Essential</option>
                  <option>Professional</option>
                  <option>Premium</option>
                </select>
              </FormField>

              <FormField label="Event Date *">
                <input
                  type="date"
                  required
                  value={editingBooking.date}
                  onChange={(e) =>
                    setEditingBooking({
                      ...editingBooking,
                      date: e.target.value,
                    })
                  }
                  className={inputClass}
                />
              </FormField>

              <FormField label="Event Time">
                <input
                  type="time"
                  value={editingBooking.time}
                  onChange={(e) =>
                    setEditingBooking({
                      ...editingBooking,
                      time: e.target.value,
                    })
                  }
                  className={inputClass}
                />
              </FormField>

              <FormField label="Number of Guests">
                <input
                  type="number"
                  min="0"
                  value={editingBooking.guests}
                  onChange={(e) =>
                    setEditingBooking({
                      ...editingBooking,
                      guests: Number(e.target.value),
                    })
                  }
                  className={inputClass}
                />
              </FormField>

              <FormField label="Booking Amount (USD)">
                <input
                  type="number"
                  min="0"
                  value={editingBooking.price}
                  onChange={(e) =>
                    setEditingBooking({
                      ...editingBooking,
                      price: Number(e.target.value),
                    })
                  }
                  className={inputClass}
                />
              </FormField>

              <FormField label="Duration">
                <input
                  value={editingBooking.duration}
                  onChange={(e) =>
                    setEditingBooking({
                      ...editingBooking,
                      duration: e.target.value,
                    })
                  }
                  className={inputClass}
                />
              </FormField>

              <FormField label="Booking Status">
                <select
                  value={editingBooking.status}
                  onChange={(e) =>
                    setEditingBooking({
                      ...editingBooking,
                      status: e.target.value,
                    })
                  }
                  className={inputClass}
                >
                  {statusOptions.map((status) => (
                    <option key={status} value={status}>{status}</option>
                  ))}
                </select>
              </FormField>

              <FormField label="Payment Status">
                <select
                  value={editingBooking.payment}
                  onChange={(e) =>
                    setEditingBooking({
                      ...editingBooking,
                      payment: e.target.value,
                    })
                  }
                  className={inputClass}
                >
                  {paymentOptions.map((payment) => (
                    <option key={payment} value={payment}>{payment}</option>
                  ))}
                </select>
              </FormField>
            </div>

            <FormField label="Event Venue">
              <input
                value={editingBooking.venue}
                onChange={(e) =>
                  setEditingBooking({
                    ...editingBooking,
                    venue: e.target.value,
                  })
                }
                className={inputClass}
              />
            </FormField>

            <FormField label="Additional Requests">
              <textarea
                rows={3}
                value={editingBooking.notes}
                onChange={(e) =>
                  setEditingBooking({
                    ...editingBooking,
                    notes: e.target.value,
                  })
                }
                className={`${inputClass} resize-y`}
              />
            </FormField>

            <div className={`flex flex-col-reverse gap-3 border-t pt-5 sm:flex-row sm:justify-end ${cardBorder}`}>
              <button
                type="button"
                onClick={() => setShowEditModal(false)}
                className={`rounded-xl border px-5 py-3 text-sm font-semibold ${cardBorder}`}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="flex items-center justify-center gap-2 rounded-xl bg-amber-400 px-6 py-3 text-sm font-bold text-black hover:bg-amber-300"
              >
                <Save size={17} />
                Save Changes
              </button>
            </div>
          </form>
        </ModalShell>
      )}
    </div>
  );
}

function DetailItem({ label, value }) {
  return (
    <div className="min-w-0">
      <p className="text-xs text-gray-400">{label}</p>
      <p className="mt-1 break-words text-sm font-semibold">{value ?? "—"}</p>
    </div>
  );
}

function FormField({ label, children }) {
  return (
    <div className="min-w-0">
      <label className="mb-2 block text-sm font-semibold">{label}</label>
      {children}
    </div>
  );
}
