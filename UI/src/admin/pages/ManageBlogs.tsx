
import { useEffect, useMemo, useState } from "react";
import { useOutletContext } from "react-router-dom";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Eye,
  X,
  Star,
  FileText,
  CheckCircle2,
  FileEdit,
  CalendarDays,
  Clock,
  User,
  Filter,
  Image as ImageIcon,
  BookOpen,
} from "lucide-react";

const STORAGE_KEY = "lensstudio_admin_blogs";

const initialBlogs = [
  {
    id: 1,
    title: "10 Essential Wedding Photography Tips",
    category: "Photography Tips",
    author: "LensStudio Team",
    date: "2026-11-05",
    readTime: "6 min read",
    image:
      "https://images.unsplash.com/photo-1519741497674-611481863552?w=1200",
    excerpt:
      "Discover practical tips to capture beautiful wedding moments, emotions, and unforgettable memories.",
    content:
      "Wedding photography is about capturing genuine emotions and meaningful moments. Plan your shots, understand the venue lighting, communicate with the couple, and always be ready for unexpected moments. Use natural light whenever possible and capture candid expressions alongside traditional portraits.",
    status: "Published",
    featured: true,
  },
  {
    id: 2,
    title: "Understanding the Golden Hour",
    category: "Photography Tips",
    author: "Admin",
    date: "2026-11-02",
    readTime: "4 min read",
    image:
      "https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?w=1200",
    excerpt:
      "Learn how to use the warm, soft light of sunrise and sunset to create stunning photographs.",
    content:
      "Golden hour is the period shortly after sunrise or before sunset. The light is softer, warmer, and more flattering than harsh midday sunlight. Position your subject thoughtfully, experiment with backlighting, and adjust your exposure to preserve the highlights.",
    status: "Published",
    featured: true,
  },
  {
    id: 3,
    title: "Choosing the Right Camera for Beginners",
    category: "Camera & Gear",
    author: "LensStudio Team",
    date: "2026-10-28",
    readTime: "8 min read",
    image:
      "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=1200",
    excerpt:
      "A beginner-friendly guide to camera types, lenses, and features worth considering.",
    content:
      "Choosing your first camera does not need to be complicated. Consider your budget, preferred photography style, portability, and lens availability. Learn the exposure triangle and practice regularly before investing in expensive equipment.",
    status: "Draft",
    featured: false,
  },
  {
    id: 4,
    title: "How to Prepare for a Professional Portrait Session",
    category: "Portrait Photography",
    author: "Admin",
    date: "2026-10-20",
    readTime: "5 min read",
    image:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=1200",
    excerpt:
      "Simple preparation ideas to help you feel confident and look natural in front of the camera.",
    content:
      "A successful portrait session starts with preparation. Choose outfits that reflect your personality, get enough rest, and discuss your preferred style with the photographer. During the session, relax and focus on natural expressions rather than perfect poses.",
    status: "Published",
    featured: false,
  },
];

const categories = [
  "Photography Tips",
  "Camera & Gear",
  "Wedding Photography",
  "Portrait Photography",
  "Event Photography",
  "Editing & Retouching",
  "Behind the Scenes",
  "Other",
];

const emptyForm = {
  title: "",
  category: "Photography Tips",
  author: "LensStudio Team",
  date: new Date().toISOString().slice(0, 10),
  readTime: "5 min read",
  image: "",
  excerpt: "",
  content: "",
  status: "Draft",
  featured: false,
};

function readBlogs() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : initialBlogs;
  } catch {
    return initialBlogs;
  }
}

function formatDate(date) {
  if (!date) return "Date not set";

  return new Date(`${date}T00:00:00`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function ManageBlogs() {
  const outletContext = useOutletContext();
  const darkMode = outletContext?.darkMode ?? false;

  const [blogs, setBlogs] = useState(readBlogs);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const [modalOpen, setModalOpen] = useState(false);
  const [previewBlog, setPreviewBlog] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState("");

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(blogs));
  }, [blogs]);

  const filteredBlogs = useMemo(() => {
    return blogs.filter((blog) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        blog.title.toLowerCase().includes(searchText) ||
        blog.excerpt.toLowerCase().includes(searchText) ||
        blog.author.toLowerCase().includes(searchText);

      const matchesCategory =
        categoryFilter === "All" || blog.category === categoryFilter;

      const matchesStatus =
        statusFilter === "All" || blog.status === statusFilter;

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [blogs, search, categoryFilter, statusFilter]);

  const stats = useMemo(
    () => ({
      total: blogs.length,
      published: blogs.filter((blog) => blog.status === "Published").length,
      drafts: blogs.filter((blog) => blog.status === "Draft").length,
      featured: blogs.filter((blog) => blog.featured).length,
    }),
    [blogs]
  );

  // Theme styles from AdminLayout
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

  const openAddModal = () => {
    setEditingId(null);
    setForm({
      ...emptyForm,
      date: new Date().toISOString().slice(0, 10),
    });
    setFormError("");
    setModalOpen(true);
  };

  const openEditModal = (blog) => {
    setEditingId(blog.id);
    setForm({
      title: blog.title,
      category: blog.category,
      author: blog.author,
      date: blog.date,
      readTime: blog.readTime,
      image: blog.image,
      excerpt: blog.excerpt,
      content: blog.content,
      status: blog.status,
      featured: blog.featured,
    });
    setFormError("");
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingId(null);
    setForm(emptyForm);
    setFormError("");
  };

  const updateForm = (field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setFormError("");

    if (
      !form.title.trim() ||
      !form.author.trim() ||
      !form.date ||
      !form.image.trim() ||
      !form.excerpt.trim() ||
      !form.content.trim()
    ) {
      setFormError("Please complete all required fields.");
      return;
    }

    try {
      const parsedUrl = new URL(form.image);
      if (!["http:", "https:"].includes(parsedUrl.protocol)) {
        throw new Error("Invalid URL");
      }
    } catch {
      setFormError(
        "Please enter a valid cover image URL starting with http:// or https://."
      );
      return;
    }

    if (editingId !== null) {
      setBlogs((previous) =>
        previous.map((blog) =>
          blog.id === editingId ? { ...form, id: editingId } : blog
        )
      );
    } else {
      setBlogs((previous) => [
        { ...form, id: Date.now() },
        ...previous,
      ]);
    }

    closeModal();
  };

  const deleteBlog = (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this blog post?"
    );

    if (confirmed) {
      setBlogs((previous) => previous.filter((blog) => blog.id !== id));
    }
  };

  const toggleFeatured = (id) => {
    setBlogs((previous) =>
      previous.map((blog) =>
        blog.id === id ? { ...blog, featured: !blog.featured } : blog
      )
    );
  };

  const toggleStatus = (id) => {
    setBlogs((previous) =>
      previous.map((blog) =>
        blog.id === id
          ? {
              ...blog,
              status: blog.status === "Published" ? "Draft" : "Published",
            }
          : blog
      )
    );
  };

  const exportBlogs = () => {
    const headers = [
      "Title",
      "Category",
      "Author",
      "Date",
      "Read Time",
      "Status",
      "Featured",
    ];

    const rows = filteredBlogs.map((blog) => [
      blog.title,
      blog.category,
      blog.author,
      blog.date,
      blog.readTime,
      blog.status,
      blog.featured ? "Yes" : "No",
    ]);

    const csv = [headers, ...rows]
      .map((row) =>
        row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(",")
      )
      .join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "lensstudio-blogs.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  return (
    <div className={`min-h-screen ${isDark ? "text-white" : "text-[#22231F]"}`}>
      {/* Page heading */}
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm text-amber-500">
            <BookOpen size={17} />
            <span className="font-semibold">Content Management</span>
          </div>

          <h1 className={`text-2xl font-bold sm:text-3xl ${heading}`}>
            Blog Management
          </h1>

          <p className={`mt-2 text-sm ${muted}`}>
            Write, organize, and manage your photography blog posts.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="flex items-center justify-center gap-2 rounded-xl bg-amber-400 px-5 py-3 text-sm font-bold text-black shadow-lg shadow-amber-400/20 transition hover:bg-amber-300"
        >
          <Plus size={19} />
          Create New Blog
        </button>
      </div>

      {/* Statistics */}
      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: "Total Blog Posts",
            value: stats.total,
            icon: FileText,
            color: "bg-blue-500/10 text-blue-500",
          },
          {
            label: "Published Posts",
            value: stats.published,
            icon: CheckCircle2,
            color: "bg-emerald-500/10 text-emerald-500",
          },
          {
            label: "Draft Posts",
            value: stats.drafts,
            icon: FileEdit,
            color: "bg-orange-500/10 text-orange-500",
          },
          {
            label: "Featured Posts",
            value: stats.featured,
            icon: Star,
            color: "bg-amber-500/10 text-amber-500",
          },
        ].map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className={`rounded-2xl border p-5 shadow-sm ${card}`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-sm ${muted}`}>{item.label}</p>
                  <h2 className={`mt-2 text-3xl font-bold ${heading}`}>
                    {item.value}
                  </h2>
                </div>

                <div className={`rounded-xl p-3 ${item.color}`}>
                  <Icon size={23} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Search and filters */}
      <div className={`mb-6 rounded-2xl border p-4 sm:p-5 ${card}`}>
        <div className="flex flex-col gap-3 xl:flex-row">
          <div className="relative flex-1">
            <Search
              size={19}
              className={`absolute left-4 top-1/2 -translate-y-1/2 ${muted}`}
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by blog title, excerpt or author..."
              className={`${inputClass} pl-11`}
            />
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative">
              <Filter
                size={16}
                className={`absolute left-3 top-1/2 -translate-y-1/2 ${muted}`}
              />
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className={`${inputClass} min-w-[170px] pl-9`}
              >
                <option value="All">All Categories</option>
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className={`${inputClass} min-w-[145px]`}
            >
              <option value="All">All Status</option>
              <option value="Published">Published</option>
              <option value="Draft">Draft</option>
            </select>

            <button
              onClick={exportBlogs}
              className={`rounded-xl border px-4 py-3 text-sm font-semibold transition hover:border-amber-400 hover:text-amber-500 ${cardBorder}`}
            >
              Export CSV
            </button>
          </div>
        </div>

        <p className={`mt-3 text-xs ${muted}`}>
          Showing {filteredBlogs.length} of {blogs.length} blog posts
        </p>
      </div>

      {/* Blog cards */}
      {filteredBlogs.length > 0 ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 2xl:grid-cols-3">
          {filteredBlogs.map((blog) => (
            <article
              key={blog.id}
              className={`group overflow-hidden rounded-2xl border shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl ${card}`}
            >
              <div className="relative h-52 overflow-hidden bg-black/10">
                <img
                  src={blog.image}
                  alt={blog.title}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  onError={(e) => {
                    e.currentTarget.src =
                      "https://placehold.co/900x500/222222/FBBF24?text=Blog+Cover";
                  }}
                />

                <div className="absolute left-4 top-4 flex flex-wrap gap-2">
                  <span className="rounded-full bg-black/70 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur">
                    {blog.category}
                  </span>

                  {blog.featured && (
                    <span className="flex items-center gap-1 rounded-full bg-amber-400 px-3 py-1.5 text-xs font-bold text-black">
                      <Star size={12} fill="currentColor" />
                      Featured
                    </span>
                  )}
                </div>

                <span
                  className={`absolute right-4 top-4 rounded-full px-3 py-1.5 text-xs font-bold ${
                    blog.status === "Published"
                      ? "bg-emerald-500 text-white"
                      : "bg-orange-400 text-black"
                  }`}
                >
                  {blog.status}
                </span>
              </div>

              <div className="p-5">
                <h3 className={`line-clamp-2 text-lg font-bold ${heading}`}>
                  {blog.title}
                </h3>

                <p className={`mt-2 line-clamp-2 text-sm leading-6 ${muted}`}>
                  {blog.excerpt}
                </p>

                <div className={`mt-4 space-y-2 border-t pt-4 ${cardBorder}`}>
                  <div className={`flex items-center gap-2 text-sm ${muted}`}>
                    <User size={15} className="text-amber-500" />
                    {blog.author}
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                    <span className={`flex items-center gap-2 text-sm ${muted}`}>
                      <CalendarDays size={15} className="text-amber-500" />
                      {formatDate(blog.date)}
                    </span>

                    <span className={`flex items-center gap-2 text-sm ${muted}`}>
                      <Clock size={15} className="text-amber-500" />
                      {blog.readTime}
                    </span>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
                  <button
                    onClick={() => setPreviewBlog(blog)}
                    className="flex items-center gap-1.5 rounded-lg px-2 py-2 text-sm font-semibold text-amber-500 transition hover:bg-amber-500/10"
                  >
                    <Eye size={16} />
                    Preview
                  </button>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => toggleFeatured(blog.id)}
                      title={blog.featured ? "Remove featured" : "Mark featured"}
                      className={`rounded-lg p-2 transition hover:bg-amber-500/10 ${
                        blog.featured ? "text-amber-500" : muted
                      }`}
                    >
                      <Star
                        size={17}
                        fill={blog.featured ? "currentColor" : "none"}
                      />
                    </button>

                    <button
                      onClick={() => toggleStatus(blog.id)}
                      title="Change publication status"
                      className={`rounded-lg p-2 transition hover:bg-emerald-500/10 ${muted} hover:text-emerald-500`}
                    >
                      <CheckCircle2 size={17} />
                    </button>

                    <button
                      onClick={() => openEditModal(blog)}
                      title="Edit blog"
                      className={`rounded-lg p-2 transition hover:bg-blue-500/10 ${muted} hover:text-blue-500`}
                    >
                      <Pencil size={17} />
                    </button>

                    <button
                      onClick={() => deleteBlog(blog.id)}
                      title="Delete blog"
                      className={`rounded-lg p-2 transition hover:bg-red-500/10 ${muted} hover:text-red-500`}
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className={`rounded-2xl border p-12 text-center ${card}`}>
          <FileText size={42} className={`mx-auto ${muted}`} />

          <h3 className={`mt-4 text-lg font-bold ${heading}`}>
            No blog posts found
          </h3>

          <p className={`mt-2 text-sm ${muted}`}>
            Try changing your search or filters, or create a new blog post.
          </p>

          <button
            onClick={openAddModal}
            className="mt-5 rounded-xl bg-amber-400 px-5 py-3 text-sm font-bold text-black hover:bg-amber-300"
          >
            Create a Blog Post
          </button>
        </div>
      )}

      {/* Add / Edit Blog Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/70 p-3 backdrop-blur-sm sm:p-6">
          <div
            className={`my-auto w-full max-w-4xl rounded-2xl border shadow-2xl ${card}`}
          >
            <div
              className={`sticky top-0 z-10 flex items-center justify-between rounded-t-2xl border-b p-5 ${card} ${cardBorder}`}
            >
              <div>
                <h2 className={`text-xl font-bold ${heading}`}>
                  {editingId !== null ? "Edit Blog Post" : "Create New Blog"}
                </h2>
                <p className={`mt-1 text-sm ${muted}`}>
                  Add the information and content for your blog post.
                </p>
              </div>

              <button
                onClick={closeModal}
                className={`rounded-lg p-2 transition hover:bg-red-500/10 hover:text-red-500 ${muted}`}
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-5 sm:p-6">
              {formError && (
                <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-500">
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className={`mb-2 block text-sm font-semibold ${heading}`}>
                    Blog Title *
                  </label>
                  <input
                    value={form.title}
                    onChange={(e) => updateForm("title", e.target.value)}
                    placeholder="Enter an engaging blog title"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={`mb-2 block text-sm font-semibold ${heading}`}>
                    Category *
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) => updateForm("category", e.target.value)}
                    className={inputClass}
                  >
                    {categories.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className={`mb-2 block text-sm font-semibold ${heading}`}>
                    Publication Status
                  </label>
                  <select
                    value={form.status}
                    onChange={(e) => updateForm("status", e.target.value)}
                    className={inputClass}
                  >
                    <option value="Draft">Draft</option>
                    <option value="Published">Published</option>
                  </select>
                </div>

                <div>
                  <label className={`mb-2 block text-sm font-semibold ${heading}`}>
                    Author *
                  </label>
                  <input
                    value={form.author}
                    onChange={(e) => updateForm("author", e.target.value)}
                    placeholder="Author name"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={`mb-2 block text-sm font-semibold ${heading}`}>
                    Publication Date *
                  </label>
                  <input
                    type="date"
                    value={form.date}
                    onChange={(e) => updateForm("date", e.target.value)}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={`mb-2 block text-sm font-semibold ${heading}`}>
                    Reading Time
                  </label>
                  <input
                    value={form.readTime}
                    onChange={(e) => updateForm("readTime", e.target.value)}
                    placeholder="e.g. 5 min read"
                    className={inputClass}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className={`mb-2 block text-sm font-semibold ${heading}`}>
                    Cover Image URL *
                  </label>
                  <input
                    type="url"
                    value={form.image}
                    onChange={(e) => updateForm("image", e.target.value)}
                    placeholder="https://example.com/blog-cover.jpg"
                    className={inputClass}
                  />

                  {form.image && (
                    <img
                      src={form.image}
                      alt="Blog cover preview"
                      className="mt-3 h-44 w-full rounded-xl border border-white/10 object-cover"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                      onLoad={(e) => {
                        e.currentTarget.style.display = "block";
                      }}
                    />
                  )}
                </div>

                <div className="sm:col-span-2">
                  <label className={`mb-2 block text-sm font-semibold ${heading}`}>
                    Short Excerpt *
                  </label>
                  <textarea
                    rows={2}
                    value={form.excerpt}
                    onChange={(e) => updateForm("excerpt", e.target.value)}
                    placeholder="Write a short introduction for the blog card..."
                    className={`${inputClass} resize-y`}
                  />
                  <p className={`mt-1 text-xs ${muted}`}>
                    This summary will appear on the public blog listing page.
                  </p>
                </div>

                <div className="sm:col-span-2">
                  <label className={`mb-2 block text-sm font-semibold ${heading}`}>
                    Blog Content *
                  </label>
                  <textarea
                    rows={9}
                    value={form.content}
                    onChange={(e) => updateForm("content", e.target.value)}
                    placeholder="Write your complete blog article here..."
                    className={`${inputClass} resize-y`}
                  />
                  <p className={`mt-1 text-xs ${muted}`}>
                    Plain text content for now. A rich text editor can be added later.
                  </p>
                </div>
              </div>

              <label
                className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 ${cardBorder}`}
              >
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) => updateForm("featured", e.target.checked)}
                  className="h-4 w-4 accent-amber-400"
                />

                <span>
                  <span className={`block text-sm font-semibold ${heading}`}>
                    Feature this blog post
                  </span>
                  <span className={`mt-1 block text-xs ${muted}`}>
                    Highlight this article on your public blog page.
                  </span>
                </span>

                <Star size={19} className="ml-auto text-amber-500" />
              </label>

              <div className={`flex flex-col-reverse gap-3 border-t pt-5 sm:flex-row sm:justify-end ${cardBorder}`}>
                <button
                  type="button"
                  onClick={closeModal}
                  className={`rounded-xl border px-5 py-3 text-sm font-semibold transition hover:border-amber-400 ${cardBorder}`}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="rounded-xl bg-amber-400 px-6 py-3 text-sm font-bold text-black transition hover:bg-amber-300"
                >
                  {editingId !== null ? "Update Blog" : "Create Blog"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Blog Preview Modal */}
      {previewBlog && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center overflow-y-auto bg-black/80 p-3 backdrop-blur-sm sm:p-6">
          <div className="my-auto w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="relative h-64 sm:h-80">
              <img
                src={previewBlog.image}
                alt={previewBlog.title}
                className="h-full w-full object-cover"
              />

              <button
                onClick={() => setPreviewBlog(null)}
                className="absolute right-4 top-4 rounded-full bg-black/60 p-2 text-white transition hover:bg-black"
              >
                <X size={21} />
              </button>

              {previewBlog.featured && (
                <span className="absolute bottom-4 left-4 flex items-center gap-1 rounded-full bg-amber-400 px-3 py-1.5 text-xs font-bold text-black">
                  <Star size={13} fill="currentColor" />
                  Featured Article
                </span>
              )}
            </div>

            <div className="max-h-[60vh] overflow-y-auto p-6 text-[#22231F] sm:p-8">
              <span className="text-xs font-bold uppercase tracking-widest text-amber-600">
                {previewBlog.category}
              </span>

              <h2 className="mt-2 text-2xl font-bold sm:text-3xl">
                {previewBlog.title}
              </h2>

              <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-gray-500">
                <span className="flex items-center gap-2">
                  <User size={15} />
                  {previewBlog.author}
                </span>

                <span className="flex items-center gap-2">
                  <CalendarDays size={15} />
                  {formatDate(previewBlog.date)}
                </span>

                <span className="flex items-center gap-2">
                  <Clock size={15} />
                  {previewBlog.readTime}
                </span>
              </div>

              <p className="mt-6 border-l-4 border-amber-400 bg-amber-50 p-4 text-sm italic leading-7 text-gray-700">
                {previewBlog.excerpt}
              </p>

              <div className="mt-6 whitespace-pre-line text-[15px] leading-8 text-gray-700">
                {previewBlog.content}
              </div>

              <div className="mt-8 flex justify-end border-t border-gray-100 pt-5">
                <button
                  onClick={() => setPreviewBlog(null)}
                  className="rounded-xl bg-[#191919] px-6 py-3 text-sm font-semibold text-white transition hover:bg-amber-400 hover:text-black"
                >
                  Close Preview
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
