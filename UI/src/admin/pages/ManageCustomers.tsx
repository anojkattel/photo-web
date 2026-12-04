
import { useEffect, useMemo, useState } from "react";
import { useOutletContext } from "react-router-dom";
import {
  Users,
  UserPlus,
  UserCheck,
  UserX,
  Search,
  Plus,
  Eye,
  Pencil,
  Trash2,
  X,
  Download,
  Mail,
  Phone,
  MapPin,
  CalendarDays,
  DollarSign,
  ShoppingBag,
  Filter,
  Save,
  Clock,
} from "lucide-react";

const STORAGE_KEY = "lensstudio_admin_customers";

const initialCustomers = [
  {
    id: "CUS-1001",
    name: "Aarav Sharma",
    email: "aarav.sharma@example.com",
    phone: "+977 9812345678",
    address: "Kathmandu, Nepal",
    status: "Active",
    joinedAt: "2026-10-12",
    totalBookings: 4,
    totalSpent: 1296,
    lastBooking: "2026-11-05",
    notes: "Interested in wedding and family photography.",
  },
  {
    id: "CUS-1002",
    name: "Priya Thapa",
    email: "priya.thapa@example.com",
    phone: "+977 9823456789",
    address: "Lalitpur, Nepal",
    status: "Active",
    joinedAt: "2026-11-02",
    totalBookings: 2,
    totalSpent: 498,
    lastBooking: "2026-11-08",
    notes: "Prefers weekend appointments.",
  },
  {
    id: "CUS-1003",
    name: "Rohan Karki",
    email: "rohan.karki@example.com",
    phone: "+977 9834567890",
    address: "Bhaktapur, Nepal",
    status: "Active",
    joinedAt: "2026-09-18",
    totalBookings: 3,
    totalSpent: 1047,
    lastBooking: "2026-10-28",
    notes: "Regular portrait photography customer.",
  },
  {
    id: "CUS-1004",
    name: "Sita Adhikari",
    email: "sita.adhikari@example.com",
    phone: "+977 9845678901",
    address: "Pokhara, Nepal",
    status: "Inactive",
    joinedAt: "2026-07-15",
    totalBookings: 1,
    totalSpent: 699,
    lastBooking: "2026-08-10",
    notes: "",
  },
  {
    id: "CUS-1005",
    name: "Bibek Gurung",
    email: "bibek.gurung@example.com",
    phone: "+977 9856789012",
    address: "Kathmandu, Nepal",
    status: "Active",
    joinedAt: "2026-11-10",
    totalBookings: 1,
    totalSpent: 349,
    lastBooking: "2026-11-10",
    notes: "Corporate event photography.",
  },
  {
    id: "CUS-1006",
    name: "Nisha Rai",
    email: "nisha.rai@example.com",
    phone: "+977 9867890123",
    address: "Dharan, Nepal",
    status: "Inactive",
    joinedAt: "2026-06-22",
    totalBookings: 2,
    totalSpent: 298,
    lastBooking: "2026-07-20",
    notes: "",
  },
];

const emptyForm = {
  name: "",
  email: "",
  phone: "",
  address: "",
  status: "Active",
  notes: "",
};

const getInitialCustomers = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (error) {
    console.error("Could not load customers:", error);
  }

  return initialCustomers;
};

const formatDate = (date) => {
  if (!date) return "—";

  return new Date(`${date}T00:00:00`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);

const isNewCustomer = (joinedAt) => {
  if (!joinedAt) return false;

  const joined = new Date(`${joinedAt}T00:00:00`);
  const today = new Date();
  const days = (today - joined) / (1000 * 60 * 60 * 24);

  return days >= 0 && days <= 30;
};

const createCustomerId = () =>
  `CUS-${Date.now().toString().slice(-6)}`;

function ManageCustomers() {
  const outletContext = useOutletContext();
  const darkMode = outletContext?.darkMode ?? false;

  const [customers, setCustomers] = useState(getInitialCustomers);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState(emptyForm);
  const [formError, setFormError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(customers));
    } catch (error) {
      console.error("Could not save customers:", error);
    }
  }, [customers]);

  const stats = useMemo(() => {
    const active = customers.filter(
      (customer) => customer.status === "Active"
    ).length;

    const inactive = customers.filter(
      (customer) => customer.status === "Inactive"
    ).length;

    const newCustomers = customers.filter((customer) =>
      isNewCustomer(customer.joinedAt)
    ).length;

    return {
      total: customers.length,
      active,
      inactive,
      newCustomers,
    };
  }, [customers]);

  const filteredCustomers = useMemo(() => {
    const query = search.toLowerCase().trim();

    return customers.filter((customer) => {
      const matchesSearch =
        customer.name.toLowerCase().includes(query) ||
        customer.email.toLowerCase().includes(query) ||
        customer.phone.toLowerCase().includes(query) ||
        customer.id.toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === "All" || customer.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [customers, search, statusFilter]);

  const cardClass = darkMode
    ? "border-white/10 bg-[#1C1C1C]"
    : "border-[#EAE8E1] bg-white";

  const headingClass = darkMode ? "text-white" : "text-[#222222]";

  const mutedClass = darkMode ? "text-gray-400" : "text-gray-500";

  const inputClass = darkMode
    ? "border-white/10 bg-[#252525] text-white placeholder:text-gray-500 focus:border-amber-400"
    : "border-gray-200 bg-white text-gray-800 placeholder:text-gray-400 focus:border-amber-500";

  const buttonSecondary = darkMode
    ? "border-white/10 bg-[#252525] text-gray-200 hover:bg-[#303030]"
    : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50";

  const showSuccess = (message) => {
    setSuccessMessage(message);
    window.setTimeout(() => setSuccessMessage(""), 3000);
  };

  const openAddForm = () => {
    setEditingCustomer(null);
    setFormData(emptyForm);
    setFormError("");
    setShowForm(true);
  };

  const openEditForm = (customer) => {
    setEditingCustomer(customer);
    setFormData({
      name: customer.name || "",
      email: customer.email || "",
      phone: customer.phone || "",
      address: customer.address || "",
      status: customer.status || "Active",
      notes: customer.notes || "",
    });
    setFormError("");
    setSelectedCustomer(null);
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingCustomer(null);
    setFormData(emptyForm);
    setFormError("");
  };

  const handleFormChange = (event) => {
    const { name, value } = event.target;
    setFormData((previous) => ({ ...previous, [name]: value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    if (
      !formData.name.trim() ||
      !formData.email.trim() ||
      !formData.phone.trim()
    ) {
      setFormError("Please complete the name, email, and phone fields.");
      return;
    }

    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email);

    if (!emailValid) {
      setFormError("Please enter a valid email address.");
      return;
    }

    const duplicateEmail = customers.some(
      (customer) =>
        customer.email.toLowerCase() === formData.email.trim().toLowerCase() &&
        customer.id !== editingCustomer?.id
    );

    if (duplicateEmail) {
      setFormError("A customer with this email address already exists.");
      return;
    }

    if (editingCustomer) {
      setCustomers((previous) =>
        previous.map((customer) =>
          customer.id === editingCustomer.id
            ? { ...customer, ...formData }
            : customer
        )
      );

      showSuccess("Customer details updated successfully.");
    } else {
      const newCustomer = {
        id: createCustomerId(),
        ...formData,
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        address: formData.address.trim(),
        joinedAt: new Date().toISOString().slice(0, 10),
        totalBookings: 0,
        totalSpent: 0,
        lastBooking: "",
      };

      setCustomers((previous) => [newCustomer, ...previous]);
      showSuccess("New customer added successfully.");
    }

    closeForm();
  };

  const handleDelete = (customer) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${customer.name}?`
    );

    if (!confirmed) return;

    setCustomers((previous) =>
      previous.filter((item) => item.id !== customer.id)
    );

    if (selectedCustomer?.id === customer.id) {
      setSelectedCustomer(null);
    }

    showSuccess("Customer deleted successfully.");
  };

  const toggleStatus = (customer) => {
    const nextStatus =
      customer.status === "Active" ? "Inactive" : "Active";

    setCustomers((previous) =>
      previous.map((item) =>
        item.id === customer.id
          ? { ...item, status: nextStatus }
          : item
      )
    );

    if (selectedCustomer?.id === customer.id) {
      setSelectedCustomer((previous) => ({
        ...previous,
        status: nextStatus,
      }));
    }

    showSuccess(`Customer marked as ${nextStatus.toLowerCase()}.`);
  };

  const exportCSV = () => {
    const headers = [
      "Customer ID",
      "Name",
      "Email",
      "Phone",
      "Address",
      "Status",
      "Joined Date",
      "Total Bookings",
      "Total Spent",
      "Last Booking",
      "Notes",
    ];

    const escapeCSV = (value) =>
      `"${String(value ?? "").replace(/"/g, '""')}"`;

    const rows = filteredCustomers.map((customer) => [
      customer.id,
      customer.name,
      customer.email,
      customer.phone,
      customer.address,
      customer.status,
      customer.joinedAt,
      customer.totalBookings,
      customer.totalSpent,
      customer.lastBooking,
      customer.notes,
    ]);

    const csv = [headers, ...rows]
      .map((row) => row.map(escapeCSV).join(","))
      .join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "lensstudio-customers.csv";
    link.click();

    URL.revokeObjectURL(url);
    showSuccess("Customer CSV exported successfully.");
  };

  const statsCards = [
    {
      label: "Total Customers",
      value: stats.total,
      icon: Users,
      color: "bg-blue-500/10 text-blue-500",
      detail: "All registered customers",
    },
    {
      label: "Active Customers",
      value: stats.active,
      icon: UserCheck,
      color: "bg-emerald-500/10 text-emerald-500",
      detail: "Currently active",
    },
    {
      label: "New Customers",
      value: stats.newCustomers,
      icon: UserPlus,
      color: "bg-amber-500/10 text-amber-500",
      detail: "Joined in the last 30 days",
    },
    {
      label: "Inactive Customers",
      value: stats.inactive,
      icon: UserX,
      color: "bg-rose-500/10 text-rose-500",
      detail: "Currently inactive",
    },
  ];

  return (
    <div className="space-y-6 pb-10">
      {/* Page heading */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm">
            <span className={mutedClass}>Dashboard</span>
            <span className={mutedClass}>/</span>
            <span className="font-medium text-amber-500">Customers</span>
          </div>

          <h1 className={`text-2xl font-bold sm:text-3xl ${headingClass}`}>
            Manage Customers
          </h1>

          <p className={`mt-1 text-sm ${mutedClass}`}>
            View and manage your photography studio customers.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={exportCSV}
            className={`inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${buttonSecondary}`}
          >
            <Download size={17} />
            Export CSV
          </button>

          <button
            onClick={openAddForm}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-bold text-black transition hover:bg-amber-300"
          >
            <Plus size={18} />
            Add Customer
          </button>
        </div>
      </div>

      {/* Success notification */}
      {successMessage && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm font-medium text-emerald-500">
          <UserCheck size={18} />
          {successMessage}
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statsCards.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className={`rounded-2xl border p-5 shadow-sm ${cardClass}`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className={`text-sm font-medium ${mutedClass}`}>
                    {stat.label}
                  </p>
                  <h2 className={`mt-3 text-3xl font-bold ${headingClass}`}>
                    {stat.value}
                  </h2>
                </div>

                <div className={`rounded-xl p-3 ${stat.color}`}>
                  <Icon size={22} />
                </div>
              </div>

              <p className={`mt-3 text-xs ${mutedClass}`}>
                {stat.detail}
              </p>
            </div>
          );
        })}
      </div>

      {/* Customer table */}
      <div className={`overflow-hidden rounded-2xl border shadow-sm ${cardClass}`}>
        <div className="flex flex-col gap-4 border-b border-inherit p-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className={`text-lg font-bold ${headingClass}`}>
              Customer Directory
            </h2>
            <p className={`mt-1 text-sm ${mutedClass}`}>
              {filteredCustomers.length} customer
              {filteredCustomers.length !== 1 ? "s" : ""} found
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative">
              <Search
                size={18}
                className={`absolute left-3 top-1/2 -translate-y-1/2 ${mutedClass}`}
              />
              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search customers..."
                className={`w-full rounded-xl border py-2.5 pl-10 pr-4 text-sm outline-none transition sm:w-64 ${inputClass}`}
              />
            </div>

            <div className="relative">
              <Filter
                size={16}
                className={`pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 ${mutedClass}`}
              />
              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                className={`w-full appearance-none rounded-xl border py-2.5 pl-9 pr-9 text-sm outline-none sm:w-40 ${inputClass}`}
              >
                <option value="All">All Status</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead
              className={
                darkMode
                  ? "bg-[#252525] text-gray-400"
                  : "bg-[#F8F7F4] text-gray-500"
              }
            >
              <tr className="text-xs uppercase tracking-wider">
                <th className="px-5 py-4 font-semibold">Customer</th>
                <th className="px-5 py-4 font-semibold">Contact</th>
                <th className="px-5 py-4 font-semibold">Joined Date</th>
                <th className="px-5 py-4 font-semibold">Bookings</th>
                <th className="px-5 py-4 font-semibold">Total Spent</th>
                <th className="px-5 py-4 font-semibold">Status</th>
                <th className="px-5 py-4 text-right font-semibold">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-inherit">
              {filteredCustomers.map((customer) => (
                <tr
                  key={customer.id}
                  className={
                    darkMode
                      ? "transition hover:bg-white/[0.03]"
                      : "transition hover:bg-gray-50"
                  }
                >
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amber-400/15 font-bold text-amber-500">
                        {customer.name.charAt(0).toUpperCase()}
                      </div>

                      <div>
                        <p className={`text-sm font-semibold ${headingClass}`}>
                          {customer.name}
                        </p>
                        <p className={`mt-1 text-xs ${mutedClass}`}>
                          {customer.id}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="px-5 py-4">
                    <p className={`text-sm ${headingClass}`}>
                      {customer.email}
                    </p>
                    <p className={`mt-1 text-xs ${mutedClass}`}>
                      {customer.phone}
                    </p>
                  </td>

                  <td className={`px-5 py-4 text-sm ${mutedClass}`}>
                    {formatDate(customer.joinedAt)}
                  </td>

                  <td className={`px-5 py-4 text-sm font-medium ${headingClass}`}>
                    {customer.totalBookings || 0}
                  </td>

                  <td className={`px-5 py-4 text-sm font-semibold ${headingClass}`}>
                    {formatCurrency(customer.totalSpent)}
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                        customer.status === "Active"
                          ? "bg-emerald-500/10 text-emerald-500"
                          : "bg-gray-500/10 text-gray-500"
                      }`}
                    >
                      {customer.status}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => setSelectedCustomer(customer)}
                        title="View customer"
                        className={`rounded-lg p-2 transition hover:bg-amber-400/10 hover:text-amber-500 ${mutedClass}`}
                      >
                        <Eye size={17} />
                      </button>

                      <button
                        onClick={() => openEditForm(customer)}
                        title="Edit customer"
                        className={`rounded-lg p-2 transition hover:bg-blue-500/10 hover:text-blue-500 ${mutedClass}`}
                      >
                        <Pencil size={17} />
                      </button>

                      <button
                        onClick={() => handleDelete(customer)}
                        title="Delete customer"
                        className={`rounded-lg p-2 transition hover:bg-rose-500/10 hover:text-rose-500 ${mutedClass}`}
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredCustomers.length === 0 && (
                <tr>
                  <td colSpan="7" className="px-5 py-16 text-center">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-amber-400/10 text-amber-500">
                      <Users size={26} />
                    </div>

                    <h3 className={`mt-4 font-semibold ${headingClass}`}>
                      No customers found
                    </h3>

                    <p className={`mt-1 text-sm ${mutedClass}`}>
                      Try another search or add a new customer.
                    </p>

                    <button
                      onClick={openAddForm}
                      className="mt-4 text-sm font-semibold text-amber-500 hover:text-amber-400"
                    >
                      + Add a customer
                    </button>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit customer modal */}
      {showForm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/60 p-4 backdrop-blur-sm">
          <div
            className={`my-auto w-full max-w-2xl rounded-2xl border shadow-2xl ${cardClass}`}
          >
            <div className="flex items-center justify-between border-b border-inherit p-5">
              <div>
                <h2 className={`text-xl font-bold ${headingClass}`}>
                  {editingCustomer ? "Edit Customer" : "Add New Customer"}
                </h2>
                <p className={`mt-1 text-sm ${mutedClass}`}>
                  Enter the customer's contact information.
                </p>
              </div>

              <button
                onClick={closeForm}
                className={`rounded-lg p-2 ${buttonSecondary}`}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-5">
              {formError && (
                <div className="rounded-xl bg-rose-500/10 px-4 py-3 text-sm text-rose-500">
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className={`mb-2 block text-sm font-medium ${headingClass}`}>
                    Full Name *
                  </label>
                  <input
                    name="name"
                    value={formData.name}
                    onChange={handleFormChange}
                    placeholder="Enter customer name"
                    className={`w-full rounded-xl border px-4 py-3 text-sm outline-none ${inputClass}`}
                  />
                </div>

                <div>
                  <label className={`mb-2 block text-sm font-medium ${headingClass}`}>
                    Email Address *
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleFormChange}
                    placeholder="customer@example.com"
                    className={`w-full rounded-xl border px-4 py-3 text-sm outline-none ${inputClass}`}
                  />
                </div>

                <div>
                  <label className={`mb-2 block text-sm font-medium ${headingClass}`}>
                    Phone Number *
                  </label>
                  <input
                    name="phone"
                    value={formData.phone}
                    onChange={handleFormChange}
                    placeholder="+977 98XXXXXXXX"
                    className={`w-full rounded-xl border px-4 py-3 text-sm outline-none ${inputClass}`}
                  />
                </div>

                <div>
                  <label className={`mb-2 block text-sm font-medium ${headingClass}`}>
                    Customer Status
                  </label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleFormChange}
                    className={`w-full rounded-xl border px-4 py-3 text-sm outline-none ${inputClass}`}
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </div>

              <div>
                <label className={`mb-2 block text-sm font-medium ${headingClass}`}>
                  Address
                </label>
                <input
                  name="address"
                  value={formData.address}
                  onChange={handleFormChange}
                  placeholder="City, Country"
                  className={`w-full rounded-xl border px-4 py-3 text-sm outline-none ${inputClass}`}
                />
              </div>

              <div>
                <label className={`mb-2 block text-sm font-medium ${headingClass}`}>
                  Customer Notes
                </label>
                <textarea
                  name="notes"
                  value={formData.notes}
                  onChange={handleFormChange}
                  rows="3"
                  placeholder="Add any useful customer information..."
                  className={`w-full resize-none rounded-xl border px-4 py-3 text-sm outline-none ${inputClass}`}
                />
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-inherit pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeForm}
                  className={`rounded-xl border px-5 py-2.5 text-sm font-semibold ${buttonSecondary}`}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-400 px-5 py-2.5 text-sm font-bold text-black transition hover:bg-amber-300"
                >
                  <Save size={17} />
                  {editingCustomer ? "Save Changes" : "Add Customer"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Customer details modal */}
      {selectedCustomer && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/60 p-4 backdrop-blur-sm">
          <div
            className={`my-auto w-full max-w-xl rounded-2xl border shadow-2xl ${cardClass}`}
          >
            <div className="flex items-center justify-between border-b border-inherit p-5">
              <h2 className={`text-xl font-bold ${headingClass}`}>
                Customer Profile
              </h2>

              <button
                onClick={() => setSelectedCustomer(null)}
                className={`rounded-lg p-2 ${buttonSecondary}`}
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-5">
              <div className="flex flex-col items-center text-center">
                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-amber-400/15 text-3xl font-bold text-amber-500">
                  {selectedCustomer.name.charAt(0).toUpperCase()}
                </div>

                <h3 className={`mt-3 text-xl font-bold ${headingClass}`}>
                  {selectedCustomer.name}
                </h3>

                <p className={`mt-1 text-sm ${mutedClass}`}>
                  {selectedCustomer.id}
                </p>

                <span
                  className={`mt-3 rounded-full px-3 py-1 text-xs font-semibold ${
                    selectedCustomer.status === "Active"
                      ? "bg-emerald-500/10 text-emerald-500"
                      : "bg-gray-500/10 text-gray-500"
                  }`}
                >
                  {selectedCustomer.status}
                </span>
              </div>

              <div className="my-6 grid grid-cols-2 gap-3">
                <div className={`rounded-xl p-4 ${darkMode ? "bg-[#252525]" : "bg-[#F8F7F4]"}`}>
                  <ShoppingBag size={19} className="text-amber-500" />
                  <p className={`mt-3 text-xl font-bold ${headingClass}`}>
                    {selectedCustomer.totalBookings || 0}
                  </p>
                  <p className={`text-xs ${mutedClass}`}>Total Bookings</p>
                </div>

                <div className={`rounded-xl p-4 ${darkMode ? "bg-[#252525]" : "bg-[#F8F7F4]"}`}>
                  <DollarSign size={19} className="text-emerald-500" />
                  <p className={`mt-3 text-xl font-bold ${headingClass}`}>
                    {formatCurrency(selectedCustomer.totalSpent)}
                  </p>
                  <p className={`text-xs ${mutedClass}`}>Total Spent</p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <Mail size={18} className="mt-0.5 text-amber-500" />
                  <div>
                    <p className={`text-xs ${mutedClass}`}>Email Address</p>
                    <p className={`text-sm font-medium ${headingClass}`}>
                      {selectedCustomer.email}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone size={18} className="mt-0.5 text-amber-500" />
                  <div>
                    <p className={`text-xs ${mutedClass}`}>Phone Number</p>
                    <p className={`text-sm font-medium ${headingClass}`}>
                      {selectedCustomer.phone}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin size={18} className="mt-0.5 text-amber-500" />
                  <div>
                    <p className={`text-xs ${mutedClass}`}>Address</p>
                    <p className={`text-sm font-medium ${headingClass}`}>
                      {selectedCustomer.address || "Not provided"}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <CalendarDays size={18} className="mt-0.5 text-amber-500" />
                  <div>
                    <p className={`text-xs ${mutedClass}`}>Joined Date</p>
                    <p className={`text-sm font-medium ${headingClass}`}>
                      {formatDate(selectedCustomer.joinedAt)}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock size={18} className="mt-0.5 text-amber-500" />
                  <div>
                    <p className={`text-xs ${mutedClass}`}>Last Booking</p>
                    <p className={`text-sm font-medium ${headingClass}`}>
                      {formatDate(selectedCustomer.lastBooking)}
                    </p>
                  </div>
                </div>
              </div>

              {selectedCustomer.notes && (
                <div className={`mt-5 rounded-xl p-4 ${darkMode ? "bg-[#252525]" : "bg-[#F8F7F4]"}`}>
                  <p className={`mb-1 text-xs font-semibold uppercase tracking-wide ${mutedClass}`}>
                    Customer Notes
                  </p>
                  <p className={`text-sm leading-6 ${headingClass}`}>
                    {selectedCustomer.notes}
                  </p>
                </div>
              )}

              <div className="mt-6 flex flex-wrap gap-2">
                <button
                  onClick={() => openEditForm(selectedCustomer)}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-amber-400 px-4 py-3 text-sm font-bold text-black hover:bg-amber-300"
                >
                  <Pencil size={16} />
                  Edit Customer
                </button>

                <button
                  onClick={() => toggleStatus(selectedCustomer)}
                  className={`rounded-xl border px-4 py-3 text-sm font-semibold ${buttonSecondary}`}
                >
                  {selectedCustomer.status === "Active"
                    ? "Deactivate"
                    : "Activate"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ManageCustomers;
