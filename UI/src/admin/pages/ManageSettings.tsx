
import { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import {
  User,
  Building2,
  SlidersHorizontal,
  Bell,
  ShieldCheck,
  Save,
  RotateCcw,
  Camera,
  Globe,
  Mail,
  Phone,
  MapPin,
  CheckCircle2,
  LockKeyhole,
  Clock,
} from "lucide-react";

const STORAGE_KEY = "lensstudio_admin_settings";

const defaultSettings = {
  profile: {
    name: "LensStudio Admin",
    email: "admin@lensstudio.com",
    phone: "+977 9800000000",
    image: "",
  },
  studio: {
    name: "LensStudio Photography",
    tagline: "Capturing moments, creating memories.",
    website: "https://lensstudio.example.com",
    email: "hello@lensstudio.demo",
    phone: "+977 980-000-0000",
    address: "Thamel, Kathmandu, Nepal",
    currency: "USD",
  },
  preferences: {
    language: "English",
    timezone: "Asia/Kathmandu",
    dateFormat: "DD/MM/YYYY",
    itemsPerPage: "10",
    compactTable: false,
  },
  notifications: {
    emailNotifications: true,
    newBookings: true,
    newMessages: true,
    bookingUpdates: true,
    customerUpdates: false,
    eventReminders: true,
  },
};

const readSettings = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (saved) {
      const parsed = JSON.parse(saved);

      return {
        profile: { ...defaultSettings.profile, ...parsed.profile },
        studio: { ...defaultSettings.studio, ...parsed.studio },
        preferences: {
          ...defaultSettings.preferences,
          ...parsed.preferences,
        },
        notifications: {
          ...defaultSettings.notifications,
          ...parsed.notifications,
        },
      };
    }
  } catch (error) {
    console.error("Unable to load settings:", error);
  }

  return defaultSettings;
};

const sections = [
  { id: "profile", label: "Admin Profile", icon: User },
  { id: "studio", label: "Studio Information", icon: Building2 },
  { id: "preferences", label: "Preferences", icon: SlidersHorizontal },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "security", label: "Security", icon: ShieldCheck },
];

function ManageSettings() {
  const outletContext = useOutletContext();
  const darkMode = outletContext?.darkMode ?? false;

  const [settings, setSettings] = useState(readSettings);
  const [activeSection, setActiveSection] = useState("profile");
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch (error) {
      console.error("Unable to save settings:", error);
    }
  }, [settings]);

  const cardClass = darkMode
    ? "border-white/10 bg-[#1C1C1C]"
    : "border-[#EAE8E1] bg-white";

  const headingClass = darkMode ? "text-white" : "text-[#222222]";

  const mutedClass = darkMode ? "text-gray-400" : "text-gray-500";

  const inputClass = darkMode
    ? "border-white/10 bg-[#252525] text-white placeholder:text-gray-500 focus:border-amber-400"
    : "border-gray-200 bg-white text-gray-800 placeholder:text-gray-400 focus:border-amber-500";

  const buttonClass = darkMode
    ? "border-white/10 bg-[#252525] text-gray-200 hover:bg-[#303030]"
    : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50";

  const showFeedback = (message, type = "success") => {
    if (type === "error") {
      setErrorMessage(message);
      setSuccessMessage("");
    } else {
      setSuccessMessage(message);
      setErrorMessage("");
    }

    window.setTimeout(() => {
      setSuccessMessage("");
      setErrorMessage("");
    }, 3500);
  };

  const updateField = (section, field, value) => {
    setSettings((previous) => ({
      ...previous,
      [section]: {
        ...previous[section],
        [field]: value,
      },
    }));
  };

  const handleSave = (event) => {
    event.preventDefault();

    if (!settings.profile.name.trim()) {
      showFeedback("Admin name is required.", "error");
      setActiveSection("profile");
      return;
    }

    if (
      !settings.profile.email.trim() ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(settings.profile.email)
    ) {
      showFeedback("Please enter a valid admin email.", "error");
      setActiveSection("profile");
      return;
    }

    if (!settings.studio.name.trim()) {
      showFeedback("Studio name is required.", "error");
      setActiveSection("studio");
      return;
    }

    if (
      settings.studio.email &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(settings.studio.email)
    ) {
      showFeedback("Please enter a valid studio email.", "error");
      setActiveSection("studio");
      return;
    }

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
      showFeedback("Settings saved successfully.");
    } catch (error) {
      console.error(error);
      showFeedback("Unable to save settings. Please try again.", "error");
    }
  };

  const handleReset = () => {
    const confirmed = window.confirm(
      "Are you sure you want to restore all settings to their default values?"
    );

    if (!confirmed) return;

    setSettings(defaultSettings);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultSettings));
    showFeedback("Settings restored to default values.");
  };

  const Toggle = ({ checked, onChange, label, description }) => (
    <div className="flex items-center justify-between gap-4 py-4">
      <div>
        <p className={`text-sm font-semibold ${headingClass}`}>{label}</p>
        {description && (
          <p className={`mt-1 text-xs leading-5 ${mutedClass}`}>
            {description}
          </p>
        )}
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition ${
          checked ? "bg-amber-400" : darkMode ? "bg-gray-600" : "bg-gray-300"
        }`}
      >
        <span
          className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow transition ${
            checked ? "left-6" : "left-1"
          }`}
        />
      </button>
    </div>
  );

  const Field = ({
    label,
    value,
    onChange,
    placeholder,
    type = "text",
    description,
  }) => (
    <div>
      <label className={`mb-2 block text-sm font-semibold ${headingClass}`}>
        {label}
      </label>

      <input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className={`w-full rounded-xl border px-4 py-3 text-sm outline-none transition ${inputClass}`}
      />

      {description && (
        <p className={`mt-1.5 text-xs ${mutedClass}`}>{description}</p>
      )}
    </div>
  );

  const SelectField = ({ label, value, onChange, options }) => (
    <div>
      <label className={`mb-2 block text-sm font-semibold ${headingClass}`}>
        {label}
      </label>

      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={`w-full rounded-xl border px-4 py-3 text-sm outline-none ${inputClass}`}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );

  const sectionDescription = {
    profile: "Manage your administrator account information.",
    studio: "Update the public information of your photography studio.",
    preferences: "Customize how the admin dashboard works.",
    notifications: "Choose which notifications you want to receive.",
    security: "Review account security and authentication information.",
  };

  return (
    <div className="space-y-6 pb-10">
      {/* Heading */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm">
            <span className={mutedClass}>Dashboard</span>
            <span className={mutedClass}>/</span>
            <span className="font-medium text-amber-500">Settings</span>
          </div>

          <h1 className={`text-2xl font-bold sm:text-3xl ${headingClass}`}>
            Settings
          </h1>

          <p className={`mt-1 text-sm ${mutedClass}`}>
            Manage your account, studio, and dashboard preferences.
          </p>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className={`inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${buttonClass}`}
        >
          <RotateCcw size={17} />
          Reset Defaults
        </button>
      </div>

      {/* Feedback */}
      {successMessage && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm font-medium text-emerald-500">
          <CheckCircle2 size={18} />
          {successMessage}
        </div>
      )}

      {errorMessage && (
        <div className="rounded-xl border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-sm font-medium text-rose-500">
          {errorMessage}
        </div>
      )}

      <form onSubmit={handleSave}>
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[250px_minmax(0,1fr)]">
          {/* Settings navigation */}
          <aside className={`rounded-2xl border p-3 ${cardClass}`}>
            <p className={`px-3 pb-3 pt-2 text-xs font-bold uppercase tracking-wider ${mutedClass}`}>
              Settings Menu
            </p>

            <div className="space-y-1">
              {sections.map((section) => {
                const Icon = section.icon;
                const active = activeSection === section.id;

                return (
                  <button
                    key={section.id}
                    type="button"
                    onClick={() => setActiveSection(section.id)}
                    className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold transition ${
                      active
                        ? "bg-amber-400 text-black"
                        : darkMode
                          ? "text-gray-300 hover:bg-white/5"
                          : "text-gray-600 hover:bg-gray-100"
                    }`}
                  >
                    <Icon size={18} />
                    {section.label}
                  </button>
                );
              })}
            </div>

            <div className={`mt-5 rounded-xl p-4 ${darkMode ? "bg-[#252525]" : "bg-[#F8F7F4]"}`}>
              <div className="flex items-center gap-2 text-amber-500">
                <ShieldCheck size={18} />
                <span className="text-xs font-bold">Admin Account</span>
              </div>

              <p className={`mt-2 text-xs leading-5 ${mutedClass}`}>
                Keep your studio information and account details up to date.
              </p>
            </div>
          </aside>

          {/* Settings content */}
          <section className={`min-w-0 rounded-2xl border shadow-sm ${cardClass}`}>
            <div className="border-b border-inherit p-5 sm:p-6">
              <h2 className={`text-xl font-bold ${headingClass}`}>
                {sections.find((item) => item.id === activeSection)?.label}
              </h2>

              <p className={`mt-1 text-sm ${mutedClass}`}>
                {sectionDescription[activeSection]}
              </p>
            </div>

            <div className="space-y-6 p-5 sm:p-6">
              {/* PROFILE */}
              {activeSection === "profile" && (
                <>
                  <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
                    <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-full bg-amber-400/15 text-amber-500">
                      {settings.profile.image ? (
                        <img
                          src={settings.profile.image}
                          alt="Admin profile"
                          className="h-full w-full object-cover"
                          onError={(event) => {
                            event.currentTarget.style.display = "none";
                          }}
                        />
                      ) : (
                        <User size={34} />
                      )}
                    </div>

                    <div>
                      <h3 className={`font-bold ${headingClass}`}>
                        Profile Information
                      </h3>
                      <p className={`mt-1 text-sm ${mutedClass}`}>
                        Update the information associated with your admin account.
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <Field
                      label="Admin Full Name"
                      value={settings.profile.name}
                      onChange={(value) => updateField("profile", "name", value)}
                      placeholder="Enter your name"
                    />

                    <Field
                      label="Admin Email"
                      type="email"
                      value={settings.profile.email}
                      onChange={(value) => updateField("profile", "email", value)}
                      placeholder="admin@example.com"
                    />

                    <Field
                      label="Phone Number"
                      value={settings.profile.phone}
                      onChange={(value) => updateField("profile", "phone", value)}
                      placeholder="+977 98XXXXXXXX"
                    />

                    <Field
                      label="Profile Image URL"
                      value={settings.profile.image}
                      onChange={(value) => updateField("profile", "image", value)}
                      placeholder="https://example.com/profile.jpg"
                    />
                  </div>
                </>
              )}

              {/* STUDIO */}
              {activeSection === "studio" && (
                <>
                  <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-amber-400/15 p-3 text-amber-500">
                      <Camera size={22} />
                    </div>
                    <div>
                      <h3 className={`font-bold ${headingClass}`}>
                        Studio Details
                      </h3>
                      <p className={`text-sm ${mutedClass}`}>
                        These details describe your photography business.
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <Field
                      label="Studio Name"
                      value={settings.studio.name}
                      onChange={(value) => updateField("studio", "name", value)}
                      placeholder="LensStudio Photography"
                    />

                    <Field
                      label="Studio Tagline"
                      value={settings.studio.tagline}
                      onChange={(value) => updateField("studio", "tagline", value)}
                      placeholder="Your studio tagline"
                    />

                    <Field
                      label="Studio Email"
                      type="email"
                      value={settings.studio.email}
                      onChange={(value) => updateField("studio", "email", value)}
                      placeholder="hello@example.com"
                    />

                    <Field
                      label="Studio Phone"
                      value={settings.studio.phone}
                      onChange={(value) => updateField("studio", "phone", value)}
                      placeholder="+977 98XXXXXXXX"
                    />

                    <Field
                      label="Website"
                      value={settings.studio.website}
                      onChange={(value) => updateField("studio", "website", value)}
                      placeholder="https://example.com"
                    />

                    <SelectField
                      label="Default Currency"
                      value={settings.studio.currency}
                      onChange={(value) => updateField("studio", "currency", value)}
                      options={[
                        { value: "USD", label: "USD - US Dollar" },
                        { value: "NPR", label: "NPR - Nepalese Rupee" },
                        { value: "INR", label: "INR - Indian Rupee" },
                        { value: "EUR", label: "EUR - Euro" },
                        { value: "GBP", label: "GBP - British Pound" },
                      ]}
                    />

                    <div className="sm:col-span-2">
                      <Field
                        label="Studio Address"
                        value={settings.studio.address}
                        onChange={(value) => updateField("studio", "address", value)}
                        placeholder="City, Country"
                      />
                    </div>
                  </div>
                </>
              )}

              {/* PREFERENCES */}
              {activeSection === "preferences" && (
                <>
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <SelectField
                      label="Dashboard Language"
                      value={settings.preferences.language}
                      onChange={(value) => updateField("preferences", "language", value)}
                      options={[
                        { value: "English", label: "English" },
                        { value: "Nepali", label: "Nepali" },
                      ]}
                    />

                    <SelectField
                      label="Timezone"
                      value={settings.preferences.timezone}
                      onChange={(value) => updateField("preferences", "timezone", value)}
                      options={[
                        { value: "Asia/Kathmandu", label: "Kathmandu (UTC+05:45)" },
                        { value: "Asia/Kolkata", label: "India (UTC+05:30)" },
                        { value: "Asia/Dubai", label: "Dubai (UTC+04:00)" },
                        { value: "Europe/London", label: "London" },
                        { value: "America/New_York", label: "New York" },
                      ]}
                    />

                    <SelectField
                      label="Date Format"
                      value={settings.preferences.dateFormat}
                      onChange={(value) => updateField("preferences", "dateFormat", value)}
                      options={[
                        { value: "DD/MM/YYYY", label: "DD/MM/YYYY" },
                        { value: "MM/DD/YYYY", label: "MM/DD/YYYY" },
                        { value: "YYYY-MM-DD", label: "YYYY-MM-DD" },
                      ]}
                    />

                    <SelectField
                      label="Rows Per Page"
                      value={settings.preferences.itemsPerPage}
                      onChange={(value) => updateField("preferences", "itemsPerPage", value)}
                      options={[
                        { value: "10", label: "10 rows" },
                        { value: "20", label: "20 rows" },
                        { value: "50", label: "50 rows" },
                        { value: "100", label: "100 rows" },
                      ]}
                    />
                  </div>

                  <div className={`divide-y divide-inherit border-y border-inherit`}>
                    <Toggle
                      label="Compact Table View"
                      description="Use tighter spacing in admin data tables."
                      checked={settings.preferences.compactTable}
                      onChange={(value) => updateField("preferences", "compactTable", value)}
                    />
                  </div>

                  <p className={`text-xs leading-5 ${mutedClass}`}>
                    These preference values are saved for future integration.
                    They do not automatically change every existing dashboard
                    component yet.
                  </p>
                </>
              )}

              {/* NOTIFICATIONS */}
              {activeSection === "notifications" && (
                <>
                  <div>
                    <h3 className={`font-bold ${headingClass}`}>
                      Notification Preferences
                    </h3>
                    <p className={`mt-1 text-sm ${mutedClass}`}>
                      Choose which types of activity you want to be notified about.
                    </p>
                  </div>

                  <div className="divide-y divide-inherit border-y border-inherit">
                    <Toggle
                      label="Email Notifications"
                      description="Enable or disable email notification preferences."
                      checked={settings.notifications.emailNotifications}
                      onChange={(value) => updateField("notifications", "emailNotifications", value)}
                    />

                    <Toggle
                      label="New Booking Alerts"
                      description="Get notified when a customer submits a booking."
                      checked={settings.notifications.newBookings}
                      onChange={(value) => updateField("notifications", "newBookings", value)}
                    />

                    <Toggle
                      label="New Message Alerts"
                      description="Get notified when someone submits a contact inquiry."
                      checked={settings.notifications.newMessages}
                      onChange={(value) => updateField("notifications", "newMessages", value)}
                    />

                    <Toggle
                      label="Booking Status Updates"
                      description="Receive notifications about booking status changes."
                      checked={settings.notifications.bookingUpdates}
                      onChange={(value) => updateField("notifications", "bookingUpdates", value)}
                    />

                    <Toggle
                      label="Customer Updates"
                      description="Receive notifications about customer account activity."
                      checked={settings.notifications.customerUpdates}
                      onChange={(value) => updateField("notifications", "customerUpdates", value)}
                    />

                    <Toggle
                      label="Event Reminders"
                      description="Receive reminders about upcoming photography events."
                      checked={settings.notifications.eventReminders}
                      onChange={(value) => updateField("notifications", "eventReminders", value)}
                    />
                  </div>

                  <p className={`text-xs leading-5 ${mutedClass}`}>
                    These are saved notification preferences only. Actual email
                    or browser notifications require notification services and
                    backend integration.
                  </p>
                </>
              )}

              {/* SECURITY */}
              {activeSection === "security" && (
                <>
                  <div className="flex items-start gap-4 rounded-xl border border-amber-500/20 bg-amber-500/10 p-4">
                    <LockKeyhole className="mt-0.5 shrink-0 text-amber-500" size={22} />
                    <div>
                      <h3 className={`font-bold ${headingClass}`}>
                        Account Security
                      </h3>
                      <p className={`mt-1 text-sm leading-6 ${mutedClass}`}>
                        Your current demo login uses frontend authentication.
                        Password changes and secure account management must be
                        implemented through your backend authentication API.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className={`rounded-xl border p-4 ${darkMode ? "border-white/10 bg-[#252525]" : "border-gray-200 bg-[#F8F7F4]"}`}>
                      <div className="flex items-center gap-3">
                        <div className="rounded-xl bg-emerald-500/10 p-3 text-emerald-500">
                          <ShieldCheck size={21} />
                        </div>
                        <div>
                          <p className={`font-semibold ${headingClass}`}>
                            Authentication
                          </p>
                          <p className={`mt-1 text-xs ${mutedClass}`}>
                            Frontend demo authentication
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className={`rounded-xl border p-4 ${darkMode ? "border-white/10 bg-[#252525]" : "border-gray-200 bg-[#F8F7F4]"}`}>
                      <div className="flex items-center gap-3">
                        <div className="rounded-xl bg-blue-500/10 p-3 text-blue-500">
                          <Mail size={21} />
                        </div>
                        <div className="min-w-0">
                          <p className={`font-semibold ${headingClass}`}>
                            Admin Account Email
                          </p>
                          <p className={`mt-1 break-all text-sm ${mutedClass}`}>
                            {settings.profile.email}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className={`rounded-xl border p-4 ${darkMode ? "border-white/10 bg-[#252525]" : "border-gray-200 bg-[#F8F7F4]"}`}>
                      <div className="flex items-center gap-3">
                        <div className="rounded-xl bg-purple-500/10 p-3 text-purple-500">
                          <Clock size={21} />
                        </div>
                        <div>
                          <p className={`font-semibold ${headingClass}`}>
                            Session Management
                          </p>
                          <p className={`mt-1 text-xs ${mutedClass}`}>
                            Manage active sessions through your authentication service.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Save footer */}
            <div className="flex flex-col-reverse gap-3 border-t border-inherit p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <p className={`text-xs ${mutedClass}`}>
                Changes are stored in this browser.
              </p>

              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-400 px-6 py-3 text-sm font-bold text-black transition hover:bg-amber-300"
              >
                <Save size={17} />
                Save Settings
              </button>
            </div>
          </section>
        </div>
      </form>
    </div>
  );
}

export default ManageSettings;
