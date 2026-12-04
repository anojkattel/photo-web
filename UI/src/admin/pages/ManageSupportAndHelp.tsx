
import { useMemo, useState } from "react";
import { useOutletContext, Link } from "react-router-dom";
import {
  Search,
  HelpCircle,
  BookOpen,
  CalendarDays,
  Images,
  Users,
  Mail,
  Settings,
  MessageCircle,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  Send,
  Phone,
  LifeBuoy,
  CheckCircle2,
  Clock,
  ShieldCheck,
  LayoutDashboard,
  FileText,
  ExternalLink,
} from "lucide-react";

const articles = [
  {
    id: 1,
    category: "Dashboard",
    title: "Understanding your admin dashboard",
    description: "Learn about dashboard statistics, analytics, and recent activities.",
    icon: LayoutDashboard,
    readTime: "3 min read",
    steps: [
      "Open Admin Dashboard from the sidebar.",
      "Review the statistics cards to see bookings, revenue, and customer counts.",
      "Use the booking analytics section to review booking activity.",
      "Check recent bookings and activity to follow up on customer requests.",
    ],
  },
  {
    id: 2,
    category: "Bookings",
    title: "How to manage customer bookings",
    description: "View, update, confirm, and manage photography bookings.",
    icon: CalendarDays,
    readTime: "4 min read",
    steps: [
      "Open Bookings from the admin sidebar.",
      "Search for a customer using their name, email, or booking ID.",
      "Open a booking to review the customer's event details.",
      "Use Edit to update booking information.",
      "Update the booking status to Pending, Confirmed, Completed, or Cancelled.",
      "Update payment status when a payment is received or refunded.",
    ],
  },
  {
    id: 3,
    category: "Gallery",
    title: "Managing your photography gallery",
    description: "Add new photos, edit descriptions, and control published images.",
    icon: Images,
    readTime: "4 min read",
    steps: [
      "Open Gallery from the admin sidebar.",
      "Click Add Image to create a new gallery entry.",
      "Enter the image title, category, image URL, and description.",
      "Choose whether the image should be featured or published.",
      "Save your changes and preview the gallery entry.",
      "Use Edit or Delete to manage existing gallery items.",
    ],
  },
  {
    id: 4,
    category: "Customers",
    title: "Managing customer information",
    description: "Add customers, update contact details, and review customer profiles.",
    icon: Users,
    readTime: "3 min read",
    steps: [
      "Open Customers from the admin sidebar.",
      "Use Add Customer to create a customer record.",
      "Enter the customer's name, email, phone number, and address.",
      "Use the eye icon to view customer details.",
      "Use Edit to update customer information.",
      "Change the customer's status when necessary.",
    ],
  },
  {
    id: 5,
    category: "Messages",
    title: "Managing customer messages",
    description: "Read inquiries, organize messages, and respond to customers.",
    icon: Mail,
    readTime: "3 min read",
    steps: [
      "Open Messages from the admin sidebar.",
      "Choose Inbox, Unread, Read, or Archived.",
      "Click a message to view its complete details.",
      "Use Mark as Read or Mark as Unread to update its status.",
      "Archive messages that you have already handled.",
      "Use Reply via Email to open your default email application.",
    ],
  },
  {
    id: 6,
    category: "Settings",
    title: "Updating studio settings",
    description: "Manage administrator details, studio information, and preferences.",
    icon: Settings,
    readTime: "4 min read",
    steps: [
      "Open Settings from the admin sidebar.",
      "Select Admin Profile to update your account information.",
      "Select Studio Information to update your studio details.",
      "Use Preferences to configure dashboard options.",
      "Choose your notification preferences.",
      "Click Save Settings to save your changes.",
    ],
  },
];

const faqs = [
  {
    question: "How do I add a new photography service?",
    answer:
      "Open Services from the admin sidebar and select Add Service. Enter the service name, category, price, duration, image, description, and features. Select Published if you want the service to appear on the public website, then save it.",
    category: "Services",
  },
  {
    question: "How can I confirm a customer booking?",
    answer:
      "Go to Bookings, find the booking, and open its details or edit form. Change its status from Pending to Confirmed and save the changes.",
    category: "Bookings",
  },
  {
    question: "How do I publish a blog post?",
    answer:
      "Open Blogs, create or edit a post, complete its title, category, author, image, excerpt, and content, then set its status to Published.",
    category: "Blogs",
  },
  {
    question: "Can I change the admin dashboard theme?",
    answer:
      "Use the theme toggle in the admin header to switch between light and dark mode. Your shared AdminLayout should manage and remember this preference.",
    category: "Settings",
  },
  {
    question: "How do I respond to customer inquiries?",
    answer:
      "Open Messages, select the customer's message, and click Reply via Email. This opens your default email application with the recipient and subject prefilled.",
    category: "Messages",
  },
  {
    question: "Can I export customer or booking information?",
    answer:
      "Yes. Open the relevant management page and use its Export CSV button to download the currently filtered records.",
    category: "General",
  },
  {
    question: "Why are my changes not appearing on another device?",
    answer:
      "The current frontend demo stores management data in browser localStorage. It is specific to the browser and device. To synchronize data across devices, connect the application to a backend API and PostgreSQL database.",
    category: "General",
  },
  {
    question: "How do I update the studio contact information?",
    answer:
      "Use the Contact Details management page to update phone numbers, email addresses, address, business hours, and social media links. The public contact page must also read the saved contact data.",
    category: "Contact",
  },
];

const categories = [
  "All",
  "Dashboard",
  "Bookings",
  "Gallery",
  "Customers",
  "Messages",
  "Settings",
];

const adminLinks = [
  { title: "Dashboard", path: "/admin/dashboard", icon: LayoutDashboard },
  { title: "Bookings", path: "/admin/bookings", icon: CalendarDays },
  { title: "Gallery", path: "/admin/gallery", icon: Images },
  { title: "Customers", path: "/admin/customers", icon: Users },
  { title: "Messages", path: "/admin/messages", icon: Mail },
  { title: "Settings", path: "/admin/settings", icon: Settings },
];

const HelpSupport = () => {
  const outletContext = useOutletContext();
  const darkMode = outletContext?.darkMode ?? false;

  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [expandedArticle, setExpandedArticle] = useState(null);
  const [expandedFaq, setExpandedFaq] = useState(null);
  const [supportForm, setSupportForm] = useState({
    name: "",
    email: "",
    category: "General",
    priority: "Normal",
    subject: "",
    description: "",
  });
  const [successMessage, setSuccessMessage] = useState("");
  const [formError, setFormError] = useState("");

  const cardClass = darkMode
    ? "border-white/10 bg-[#1C1C1C]"
    : "border-[#EAE8E1] bg-white";

  const headingClass = darkMode ? "text-white" : "text-[#222222]";

  const mutedClass = darkMode ? "text-gray-400" : "text-gray-500";

  const inputClass = darkMode
    ? "border-white/10 bg-[#252525] text-white placeholder:text-gray-500 focus:border-amber-400"
    : "border-gray-200 bg-white text-gray-800 placeholder:text-gray-400 focus:border-amber-500";

  const filteredArticles = useMemo(() => {
    const query = search.toLowerCase().trim();

    return articles.filter((article) => {
      const matchesCategory =
        activeCategory === "All" || article.category === activeCategory;

      const matchesSearch =
        article.title.toLowerCase().includes(query) ||
        article.description.toLowerCase().includes(query) ||
        article.category.toLowerCase().includes(query) ||
        article.steps.some((step) => step.toLowerCase().includes(query));

      return matchesCategory && matchesSearch;
    });
  }, [search, activeCategory]);

  const filteredFaqs = useMemo(() => {
    const query = search.toLowerCase().trim();

    return faqs.filter(
      (faq) =>
        faq.question.toLowerCase().includes(query) ||
        faq.answer.toLowerCase().includes(query) ||
        faq.category.toLowerCase().includes(query)
    );
  }, [search]);

  const handleSupportChange = (event) => {
    const { name, value } = event.target;

    setSupportForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSupportSubmit = (event) => {
    event.preventDefault();
    setFormError("");
    setSuccessMessage("");

    if (
      !supportForm.name.trim() ||
      !supportForm.email.trim() ||
      !supportForm.subject.trim() ||
      !supportForm.description.trim()
    ) {
      setFormError("Please complete all required fields.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(supportForm.email)) {
      setFormError("Please enter a valid email address.");
      return;
    }

    const newRequest = {
      ...supportForm,
      id: `SUP-${Date.now()}`,
      createdAt: new Date().toISOString(),
      status: "Open",
    };

    try {
      const saved = JSON.parse(
        localStorage.getItem("lensstudio_support_requests") || "[]"
      );

      localStorage.setItem(
        "lensstudio_support_requests",
        JSON.stringify([newRequest, ...saved])
      );

      setSuccessMessage(
        "Your support request has been saved in this browser."
      );

      setSupportForm({
        name: "",
        email: "",
        category: "General",
        priority: "Normal",
        subject: "",
        description: "",
      });
    } catch (error) {
      console.error("Unable to save support request:", error);
      setFormError("Unable to save your request. Please try again.");
    }
  };

  return (
    <div className="space-y-6 pb-10">
      {/* Page heading */}
      <div>
        <div className="mb-2 flex items-center gap-2 text-sm">
          <span className={mutedClass}>Dashboard</span>
          <span className={mutedClass}>/</span>
          <span className="font-medium text-amber-500">Help & Support</span>
        </div>

        <h1 className={`text-2xl font-bold sm:text-3xl ${headingClass}`}>
          Help & Support
        </h1>

        <p className={`mt-1 text-sm ${mutedClass}`}>
          Find answers, learn how to use your dashboard, or contact support.
        </p>
      </div>

      {/* Hero */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#27231B] via-[#181818] to-[#111111] p-6 text-white shadow-lg sm:p-10">
        <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full bg-amber-400/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 left-1/3 h-64 w-64 rounded-full bg-amber-500/10 blur-3xl" />

        <div className="relative z-10 max-w-2xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1.5 text-xs font-semibold text-amber-300">
            <LifeBuoy size={15} />
            LENSSTUDIO SUPPORT CENTER
          </span>

          <h2 className="mt-5 text-3xl font-bold leading-tight sm:text-4xl">
            How can we help
            <span className="text-amber-400"> you today?</span>
          </h2>

          <p className="mt-3 max-w-xl text-sm leading-7 text-gray-300 sm:text-base">
            Explore our help guides, find quick answers, and get assistance
            with managing your photography studio.
          </p>

          <div className="relative mt-6 max-w-xl">
            <Search
              size={20}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search help articles and FAQs..."
              className="w-full rounded-xl border border-white/10 bg-white/10 py-4 pl-12 pr-4 text-sm text-white outline-none backdrop-blur-sm placeholder:text-gray-400 focus:border-amber-400"
            />
          </div>
        </div>

        <div className="absolute bottom-5 right-8 hidden opacity-20 lg:block">
          <HelpCircle size={170} strokeWidth={0.8} />
        </div>
      </div>

      {/* Quick support cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <a
          href="mailto:hello@lensstudio.demo?subject=LensStudio%20Admin%20Support"
          className={`group rounded-2xl border p-5 transition hover:-translate-y-1 hover:border-amber-400/50 ${cardClass}`}
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-400/15 text-amber-500">
            <Mail size={23} />
          </div>
          <h3 className={`mt-4 font-bold ${headingClass}`}>Email Support</h3>
          <p className={`mt-2 text-sm leading-6 ${mutedClass}`}>
            Send your questions and get help through email.
          </p>
          <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-amber-500">
            hello@lensstudio.demo
            <ArrowRight size={16} className="transition group-hover:translate-x-1" />
          </span>
        </a>

        <a
          href="https://wa.me/9779800000000"
          target="_blank"
          rel="noreferrer"
          className={`group rounded-2xl border p-5 transition hover:-translate-y-1 hover:border-amber-400/50 ${cardClass}`}
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-500">
            <MessageCircle size={23} />
          </div>
          <h3 className={`mt-4 font-bold ${headingClass}`}>WhatsApp Support</h3>
          <p className={`mt-2 text-sm leading-6 ${mutedClass}`}>
            Contact the studio support team through WhatsApp.
          </p>
          <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-amber-500">
            Start a conversation
            <ExternalLink size={15} />
          </span>
        </a>

        <div className={`rounded-2xl border p-5 ${cardClass}`}>
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-500/10 text-blue-500">
            <Clock size={23} />
          </div>
          <h3 className={`mt-4 font-bold ${headingClass}`}>Support Hours</h3>
          <p className={`mt-2 text-sm leading-6 ${mutedClass}`}>
            Our sample support schedule for assistance.
          </p>
          <p className={`mt-4 text-sm font-semibold ${headingClass}`}>
            Sunday – Friday
          </p>
          <p className={`mt-1 text-xs ${mutedClass}`}>
            10:00 AM – 6:00 PM (Nepal Time)
          </p>
        </div>
      </div>

      {/* Help articles */}
      <section className={`rounded-2xl border p-5 shadow-sm sm:p-6 ${cardClass}`}>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className={`text-xl font-bold ${headingClass}`}>
              Help Articles & Guides
            </h2>
            <p className={`mt-1 text-sm ${mutedClass}`}>
              Step-by-step instructions for using your admin dashboard.
            </p>
          </div>

          <span className={`text-sm ${mutedClass}`}>
            {filteredArticles.length} articles found
          </span>
        </div>

        {/* Categories */}
        <div className="mt-5 flex gap-2 overflow-x-auto pb-2">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setActiveCategory(category)}
              className={`shrink-0 rounded-xl px-4 py-2 text-xs font-semibold transition ${
                activeCategory === category
                  ? "bg-amber-400 text-black"
                  : darkMode
                    ? "bg-[#252525] text-gray-300 hover:bg-[#303030]"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          {filteredArticles.map((article) => {
            const Icon = article.icon;
            const expanded = expandedArticle === article.id;

            return (
              <div
                key={article.id}
                className={`overflow-hidden rounded-xl border ${
                  darkMode ? "border-white/10 bg-[#252525]" : "border-gray-200 bg-[#FCFBF9]"
                }`}
              >
                <button
                  onClick={() =>
                    setExpandedArticle(expanded ? null : article.id)
                  }
                  className="flex w-full items-start gap-4 p-4 text-left"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-400/15 text-amber-500">
                    <Icon size={21} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-amber-500">
                        {article.category}
                      </span>
                      <span className={`text-[10px] ${mutedClass}`}>
                        • {article.readTime}
                      </span>
                    </div>

                    <h3 className={`mt-1 text-sm font-bold ${headingClass}`}>
                      {article.title}
                    </h3>

                    <p className={`mt-1 text-xs leading-5 ${mutedClass}`}>
                      {article.description}
                    </p>
                  </div>

                  <div className={`mt-1 ${mutedClass}`}>
                    {expanded ? (
                      <ChevronUp size={18} />
                    ) : (
                      <ChevronDown size={18} />
                    )}
                  </div>
                </button>

                {expanded && (
                  <div className={`border-t border-inherit px-5 py-4 ${darkMode ? "bg-[#1C1C1C]" : "bg-white"}`}>
                    <p className={`mb-3 text-xs font-bold uppercase tracking-wider ${mutedClass}`}>
                      Step-by-step guide
                    </p>

                    <ol className="space-y-3">
                      {article.steps.map((step, index) => (
                        <li key={index} className="flex gap-3">
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-400/15 text-xs font-bold text-amber-500">
                            {index + 1}
                          </span>
                          <p className={`text-sm leading-6 ${headingClass}`}>
                            {step}
                          </p>
                        </li>
                      ))}
                    </ol>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {filteredArticles.length === 0 && (
          <div className="py-12 text-center">
            <BookOpen size={32} className={`mx-auto ${mutedClass}`} />
            <p className={`mt-3 font-semibold ${headingClass}`}>
              No help articles found
            </p>
            <p className={`mt-1 text-sm ${mutedClass}`}>
              Try a different keyword or category.
            </p>
          </div>
        )}
      </section>

      {/* FAQs */}
      <section className={`rounded-2xl border p-5 shadow-sm sm:p-6 ${cardClass}`}>
        <div>
          <h2 className={`text-xl font-bold ${headingClass}`}>
            Frequently Asked Questions
          </h2>
          <p className={`mt-1 text-sm ${mutedClass}`}>
            Quick answers to common admin questions.
          </p>
        </div>

        <div className="mt-5 divide-y divide-inherit">
          {filteredFaqs.map((faq, index) => {
            const expanded = expandedFaq === index;

            return (
              <div key={faq.question}>
                <button
                  onClick={() => setExpandedFaq(expanded ? null : index)}
                  className="flex w-full items-center justify-between gap-4 py-4 text-left"
                >
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-amber-500">
                      {faq.category}
                    </span>
                    <p className={`mt-1 text-sm font-semibold ${headingClass}`}>
                      {faq.question}
                    </p>
                  </div>

                  <span className={mutedClass}>
                    {expanded ? (
                      <ChevronUp size={19} />
                    ) : (
                      <ChevronDown size={19} />
                    )}
                  </span>
                </button>

                {expanded && (
                  <p className={`max-w-4xl pb-4 text-sm leading-7 ${mutedClass}`}>
                    {faq.answer}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        {filteredFaqs.length === 0 && (
          <p className={`py-8 text-center text-sm ${mutedClass}`}>
            No matching FAQs found.
          </p>
        )}
      </section>

      {/* Quick navigation */}
      <section>
        <div className="mb-4">
          <h2 className={`text-xl font-bold ${headingClass}`}>
            Quick Admin Navigation
          </h2>
          <p className={`mt-1 text-sm ${mutedClass}`}>
            Quickly open the management pages you use most.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
          {adminLinks.map((item) => {
            const Icon = item.icon;

            return (
              <Link
                key={item.path}
                to={item.path}
                className={`group flex flex-col items-center rounded-xl border p-4 text-center transition hover:-translate-y-1 hover:border-amber-400/50 ${cardClass}`}
              >
                <div className="rounded-xl bg-amber-400/15 p-3 text-amber-500 transition group-hover:bg-amber-400 group-hover:text-black">
                  <Icon size={21} />
                </div>

                <span className={`mt-3 text-xs font-semibold ${headingClass}`}>
                  {item.title}
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Support request form */}
      <section className={`overflow-hidden rounded-2xl border shadow-sm ${cardClass}`}>
        <div className="bg-gradient-to-r from-[#27231B] to-[#171717] p-5 text-white sm:p-7">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-amber-400/15 p-3 text-amber-400">
              <LifeBuoy size={24} />
            </div>

            <div>
              <h2 className="text-xl font-bold">Still need help?</h2>
              <p className="mt-1 text-sm text-gray-300">
                Submit a support request and describe your issue.
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSupportSubmit} className="space-y-5 p-5 sm:p-7">
          {successMessage && (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-4 text-sm font-medium text-emerald-500">
              <CheckCircle2 size={19} />
              {successMessage}
            </div>
          )}

          {formError && (
            <div className="rounded-xl border border-rose-500/20 bg-rose-500/10 p-4 text-sm text-rose-500">
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label className={`mb-2 block text-sm font-semibold ${headingClass}`}>
                Your Name *
              </label>
              <input
                name="name"
                value={supportForm.name}
                onChange={handleSupportChange}
                placeholder="Enter your name"
                className={`w-full rounded-xl border px-4 py-3 text-sm outline-none ${inputClass}`}
              />
            </div>

            <div>
              <label className={`mb-2 block text-sm font-semibold ${headingClass}`}>
                Email Address *
              </label>
              <input
                type="email"
                name="email"
                value={supportForm.email}
                onChange={handleSupportChange}
                placeholder="your@email.com"
                className={`w-full rounded-xl border px-4 py-3 text-sm outline-none ${inputClass}`}
              />
            </div>

            <div>
              <label className={`mb-2 block text-sm font-semibold ${headingClass}`}>
                Support Category
              </label>
              <select
                name="category"
                value={supportForm.category}
                onChange={handleSupportChange}
                className={`w-full rounded-xl border px-4 py-3 text-sm outline-none ${inputClass}`}
              >
                <option value="General">General</option>
                <option value="Bookings">Bookings</option>
                <option value="Gallery">Gallery</option>
                <option value="Customers">Customers</option>
                <option value="Messages">Messages</option>
                <option value="Technical Issue">Technical Issue</option>
                <option value="Account & Security">Account & Security</option>
              </select>
            </div>

            <div>
              <label className={`mb-2 block text-sm font-semibold ${headingClass}`}>
                Priority
              </label>
              <select
                name="priority"
                value={supportForm.priority}
                onChange={handleSupportChange}
                className={`w-full rounded-xl border px-4 py-3 text-sm outline-none ${inputClass}`}
              >
                <option value="Low">Low</option>
                <option value="Normal">Normal</option>
                <option value="High">High</option>
                <option value="Urgent">Urgent</option>
              </select>
            </div>
          </div>

          <div>
            <label className={`mb-2 block text-sm font-semibold ${headingClass}`}>
              Subject *
            </label>
            <input
              name="subject"
              value={supportForm.subject}
              onChange={handleSupportChange}
              placeholder="Briefly describe your issue"
              className={`w-full rounded-xl border px-4 py-3 text-sm outline-none ${inputClass}`}
            />
          </div>

          <div>
            <label className={`mb-2 block text-sm font-semibold ${headingClass}`}>
              Describe Your Issue *
            </label>
            <textarea
              name="description"
              value={supportForm.description}
              onChange={handleSupportChange}
              rows={5}
              placeholder="Explain what happened and what help you need..."
              className={`w-full resize-y rounded-xl border px-4 py-3 text-sm outline-none ${inputClass}`}
            />
          </div>

          <div className="flex flex-col gap-3 border-t border-inherit pt-5 sm:flex-row sm:items-center sm:justify-between">
            <p className={`text-xs leading-5 ${mutedClass}`}>
              Your request is saved locally in this demo version.
            </p>

            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-400 px-6 py-3 text-sm font-bold text-black transition hover:bg-amber-300"
            >
              <Send size={17} />
              Submit Support Request
            </button>
          </div>
        </form>
      </section>

      {/* Footer note */}
      <div className={`flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed p-5 text-center sm:flex-row ${darkMode ? "border-white/10" : "border-gray-300"}`}>
        <ShieldCheck size={19} className="text-amber-500" />
        <p className={`text-xs ${mutedClass}`}>
          LensStudio Admin Support Center · Keep your account information secure.
        </p>
      </div>
    </div>
  );
};

export default HelpSupport;
