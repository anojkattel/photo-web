import { useCallback, useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from "react";
import { useOutletContext } from "react-router-dom";
import {
  Plus,
  Pencil,
  Trash2,
  Eye,
  X,
  HelpCircle,
  CheckCircle2,
  FileEdit,
  Star,
  ChevronDown,
  ChevronUp,
  GripVertical,
  Save,
} from "lucide-react";
import FAQService from "../../services/faq.services";
import {
  type FAQErrorsModel,
  type FAQPaginationFilters,
  type FAQContent,
  faqFilterConfig,
} from "../../UIModel/ui.faq.model";
import UtilityService from "../../services/ui.utility.services";
import ServerPagination, {
  type PaginationRequest,
  type PaginationResponse,
} from "../../utility/ServerPagination";
import type { EventPaginationFilters } from "../../UIModel/ui.events.model";

const emptyForm: FAQContent = {
  id: 0,
  question: "",
  answer: "",
  category: "Photography",
  status: "Published",
  featured: false,
  order: 0,
};

export default function ManageFAQ() {
  const faqServices = useMemo(() => FAQService(), []);
  const utilityServices = useMemo(() => UtilityService(), []);
  const outletContext = useOutletContext<{ darkMode: boolean | null }>();
  const darkMode = outletContext?.darkMode ?? false;

  const [categories, setCategories] = useState<string[] | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [showPreview, setShowPreview] = useState<FAQContent | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState<FAQErrorsModel | null>({});
  const [message, setMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  const isDark = darkMode;

  const card = isDark ? "border-white/10 bg-[#1C1C1C]" : "border-[#EAE8E1] bg-white";

  const cardBorder = isDark ? "border-white/10" : "border-[#EAE8E1]";

  const heading = isDark ? "text-white" : "text-[#22231F]";
  const muted = isDark ? "text-gray-400" : "text-[#88877F]";

  const inputClass = `w-full rounded-xl border px-4 py-3 text-sm outline-none transition focus:border-amber-400 focus:ring-2 focus:ring-amber-400/10 ${
    isDark
      ? "border-white/10 bg-[#252525] text-white placeholder:text-gray-500"
      : "border-[#EAE8E1] bg-[#FAFAF8] text-[#22231F] placeholder:text-gray-400"
  }`;

  const getFAQContent = useCallback(async () => {
    try {
      const categoriesResult = await utilityServices.GetUtilityData();
      const uniqueCategories = [...new Set(categoriesResult.FAQCategories?.map((item) => item))];
      setCategories(uniqueCategories);
    } catch (error) {
      console.error("FAQ loading error:", error);
      setSaveError("Failed to load faq data");
    }
  }, [faqServices]);

  useEffect(() => {
    getFAQContent();
  }, [getFAQContent]);

  const fetchFAQContent = useCallback(
    async ({
      page,
      pageSize,
      search,
      filters,
    }: PaginationRequest<FAQPaginationFilters>): Promise<PaginationResponse<FAQContent>> => {
      return await faqServices.GetFAQContent({
        page,
        pageSize,
        search,
        filters: [
          ...(filters.category ? [{ name: "category", value: filters.category }] : []),
          ...(filters.status ? [{ name: "status", value: filters.status }] : []),
        ],
        IsRequestFromWeb: false,
      });
    },
    []
  );

  const openAddModal = () => {
    setEditingId(null);
    setForm(emptyForm);
    setErrors({});
    setShowModal(true);
  };

  const openEditModal = (faq: FAQContent) => {
    setEditingId(faq.id);
    setForm({
      question: faq.question,
      answer: faq.answer,
      category: faq.category,
      status: faq.status,
      featured: faq.featured,
      id: faq.id,
      order: faq.order,
    });
    setErrors({});
    setShowModal(true);
  };

  const validateForm = () => {
    const nextErrors: FAQErrorsModel = {};

    if (!form.question.trim()) {
      nextErrors.question = "Question is required.";
    }

    if (!form.answer.trim()) {
      nextErrors.answer = "Answer is required.";
    }

    if (form.question.trim().length < 5) {
      nextErrors.question = "Question must contain at least 5 characters.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const saveUpdateFAQ = async (
    faq: FAQContent,
    successMessage: string,
    IsDeleted: boolean
  ): Promise<boolean> => {
    try {
      setIsSaving(true);
      setSaveError("");
      if (IsDeleted) {
        await faqServices.Delete(faq.id);
      } else {
        await faqServices.saveAndUpdateFAQContent(faq);
      }

      // Update React state only after backend save succeeds

      setMessage(successMessage);

      window.setTimeout(() => setMessage(""), 3000);

      return true;
    } catch (error) {
      console.error("FAQ save error:", error);
      setSaveError("Unable to save FAQ changes. Please try again.");
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  const handleSubmit = async (e: ChangeEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    const success = await saveUpdateFAQ(
      form,
      editingId !== null ? "FAQ updated successfully!" : "New FAQ added successfully!",
      false
    );

    if (success) {
      setShowModal(false);
      setForm(emptyForm);
      setEditingId(null);
      setErrors({});
    }
  };

  const deleteFAQ = async (faq: FAQContent) => {
    if (!window.confirm("Are you sure you want to delete this FAQ?")) {
      return;
    }
    await saveUpdateFAQ(faq, "FAQ deleted successfully!", true);
  };

  const toggleFeatured = async (faq: FAQContent) => {
    faq.featured = !faq.featured;
    await saveUpdateFAQ(faq, "FAQ featured status updated successfully!", false);
  };

  const toggleStatus = async (faq: FAQContent) => {
    faq.status = faq.status === "Published" ? "Draft" : "Published";
    await saveUpdateFAQ(faq, "FAQ publishing status updated successfully!", false);
  };

  // Loading state
  if (isSaving) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-amber-500 border-t-transparent" />
          <p className="mt-4 text-gray-500">Loading About page...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (saveError) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-6">
        <div className="text-center">
          <p className="text-lg font-semibold text-red-600">{saveError}</p>
        </div>
      </div>
    );
  }
  return (
    <div className={`min-h-screen ${heading}`}>
      {/* Header */}
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-amber-500">
            <HelpCircle size={17} />
            Website Management
          </div>

          <h1 className="text-2xl font-bold sm:text-3xl">FAQ Management</h1>

          <p className={`mt-2 text-sm ${muted}`}>
            Create, organize, and manage frequently asked questions.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={openAddModal}
            className="flex items-center gap-2 rounded-xl bg-amber-400 px-5 py-3 text-sm font-bold text-black transition hover:bg-amber-300"
          >
            <Plus size={18} />
            Add FAQ
          </button>
        </div>
      </div>

      {message && (
        <div className="mb-6 flex items-center gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-500">
          <CheckCircle2 size={18} />
          {message}
        </div>
      )}

      {/* Filters */}

      {/* FAQ List */}
      <div className="space-y-4">
        <div>
          <ServerPagination<FAQContent, FAQPaginationFilters>
            fetchPage={fetchFAQContent}
            initialFilters={{ category: "All", status: "All" }}
            filtersConfig={[
              {
                ...faqFilterConfig[0],
                options: (categories ?? []).map((category) => ({
                  label: category,
                  value: category,
                })),
              },
              faqFilterConfig[1],
            ]}
            initialPage={1}
            showSearch
            showControls
            showResultInfo
            paginationPosition="both"
            resultInfoPosition="top"
            darkMode={darkMode}
            emptyMessage="No Faq match your search or filters."
          >
            {({ items: paginatedFAQS }) =>
              paginatedFAQS?.map((faq) => (
                <div key={faq.id} className={`overflow-hidden rounded-2xl border ${card}`}>
                  <div className="flex flex-col gap-4 p-4 sm:p-5 lg:flex-row lg:items-center">
                    <div className="flex min-w-0 flex-1 items-start gap-3">
                      <div
                        className={`mt-1 hidden rounded-lg p-2 sm:block ${isDark ? "bg-white/5" : "bg-[#F5F4EF]"}`}
                      >
                        <GripVertical size={17} className={muted} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="mb-2 flex flex-wrap items-center gap-2">
                          <span className="rounded-full bg-amber-400/10 px-3 py-1 text-[11px] font-bold text-amber-500">
                            {faq.category}
                          </span>

                          <span
                            className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                              faq.status === "Published"
                                ? "bg-emerald-500/10 text-emerald-500"
                                : "bg-orange-500/10 text-orange-500"
                            }`}
                          >
                            {faq.status}
                          </span>

                          {faq.featured && (
                            <span className="flex items-center gap-1 rounded-full bg-amber-400/10 px-2.5 py-1 text-[11px] font-bold text-amber-500">
                              <Star size={11} />
                              Featured
                            </span>
                          )}
                        </div>

                        <h3 className="text-base font-bold sm:text-lg">{faq.question}</h3>

                        {expandedId === faq.id && (
                          <p className={`mt-3 whitespace-pre-line text-sm leading-7 ${muted}`}>
                            {faq.answer}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 lg:justify-end">
                      <button
                        onClick={() => setExpandedId(expandedId === faq.id ? null : faq.id)}
                        title="Expand answer"
                        className={`rounded-lg border p-2.5 transition hover:border-amber-400 hover:text-amber-500 ${cardBorder}`}
                      >
                        {expandedId === faq.id ? (
                          <ChevronUp size={17} />
                        ) : (
                          <ChevronDown size={17} />
                        )}
                      </button>

                      <button
                        onClick={() => setShowPreview(faq)}
                        title="Preview"
                        className={`rounded-lg border p-2.5 transition hover:border-amber-400 hover:text-amber-500 ${cardBorder}`}
                      >
                        <Eye size={17} />
                      </button>

                      <button
                        onClick={() => toggleFeatured(faq)}
                        title="Toggle featured"
                        className={`rounded-lg border p-2.5 transition hover:border-amber-400 ${
                          faq.featured ? "border-amber-400/40 text-amber-500" : cardBorder
                        }`}
                      >
                        <Star size={17} />
                      </button>

                      <button
                        onClick={() => toggleStatus(faq)}
                        title="Toggle publish status"
                        className={`rounded-lg border p-2.5 text-xs font-semibold transition hover:border-amber-400 ${cardBorder}`}
                      >
                        {faq.status === "Published" ? "Unpublish" : "Publish"}
                      </button>

                      <button
                        onClick={() => openEditModal(faq)}
                        title="Edit FAQ"
                        className="rounded-lg border border-blue-500/20 p-2.5 text-blue-500 transition hover:bg-blue-500/10"
                      >
                        <Pencil size={17} />
                      </button>

                      <button
                        onClick={() => deleteFAQ(faq)}
                        title="Delete FAQ"
                        className="rounded-lg border border-red-500/20 p-2.5 text-red-500 transition hover:bg-red-500/10"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            }
          </ServerPagination>
        </div>
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/70 p-3 backdrop-blur-sm sm:p-6">
          <div
            className={`my-auto w-full max-w-2xl overflow-hidden rounded-2xl border shadow-2xl ${card}`}
          >
            <div className={`flex items-center justify-between border-b p-5 ${cardBorder}`}>
              <div>
                <h2 className="text-xl font-bold">{editingId ? "Edit FAQ" : "Add New FAQ"}</h2>
                <p className={`mt-1 text-sm ${muted}`}>Enter the question and its answer below.</p>
              </div>

              <button
                onClick={() => setShowModal(false)}
                className={`rounded-lg p-2 transition hover:bg-red-500/10 hover:text-red-500 ${muted}`}
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-5 sm:p-6">
              <div>
                <label className="mb-2 block text-sm font-semibold">Question *</label>

                <input
                  value={form.question}
                  onChange={(e) =>
                    setForm((previous) => ({
                      ...previous,
                      question: e.target.value,
                    }))
                  }
                  placeholder="Enter frequently asked question"
                  className={inputClass}
                />

                {errors?.question && <p className="mt-1 text-xs text-red-500">{errors.question}</p>}
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">Answer *</label>

                <textarea
                  rows={6}
                  value={form.answer}
                  onChange={(e) =>
                    setForm((previous) => ({
                      ...previous,
                      answer: e.target.value,
                    }))
                  }
                  placeholder="Write a clear and helpful answer..."
                  className={`${inputClass} resize-y`}
                />

                {errors?.answer && <p className="mt-1 text-xs text-red-500">{errors.answer}</p>}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold">Category</label>

                  <select
                    value={form.category}
                    onChange={(e) =>
                      setForm((previous) => ({
                        ...previous,
                        category: e.target.value,
                      }))
                    }
                    className={inputClass}
                  >
                    {categories?.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold">Status</label>

                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm((previous) => ({
                        ...previous,
                        status: e.target.value,
                      }))
                    }
                    className={inputClass}
                  >
                    <option value="Published">Published</option>
                    <option value="Draft">Draft</option>
                  </select>
                </div>
              </div>

              <label
                className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 ${cardBorder}`}
              >
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) =>
                    setForm((previous) => ({
                      ...previous,
                      featured: e.target.checked,
                    }))
                  }
                  className="h-4 w-4 accent-amber-400"
                />

                <div>
                  <p className="text-sm font-semibold">Mark as Featured</p>
                  <p className={`mt-1 text-xs ${muted}`}>
                    Highlight this FAQ on your public FAQ page.
                  </p>
                </div>

                <Star size={18} className="ml-auto text-amber-500" />
              </label>

              <div
                className={`flex flex-col-reverse gap-3 border-t pt-5 sm:flex-row sm:justify-end ${cardBorder}`}
              >
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className={`rounded-xl border px-5 py-3 text-sm font-semibold ${cardBorder}`}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="flex items-center justify-center gap-2 rounded-xl bg-amber-400 px-6 py-3 text-sm font-bold text-black transition hover:bg-amber-300"
                >
                  <Save size={17} />
                  {editingId ? "Update FAQ" : "Save FAQ"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Preview Modal */}
      {showPreview && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className={`w-full max-w-xl overflow-hidden rounded-2xl border shadow-2xl ${card}`}>
            <div className={`flex items-center justify-between border-b p-5 ${cardBorder}`}>
              <div className="flex items-center gap-2">
                <HelpCircle className="text-amber-500" size={20} />
                <h2 className="font-bold">FAQ Preview</h2>
              </div>

              <button
                onClick={() => setShowPreview(null)}
                className={`rounded-lg p-2 ${muted} hover:bg-red-500/10 hover:text-red-500`}
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-6">
              <span className="rounded-full bg-amber-400/10 px-3 py-1 text-xs font-bold text-amber-500">
                {showPreview.category}
              </span>

              <h3 className="mt-5 text-xl font-bold">{showPreview.question}</h3>

              <p className={`mt-4 whitespace-pre-line text-sm leading-7 ${muted}`}>
                {showPreview.answer}
              </p>

              <div className={`mt-6 flex flex-wrap items-center gap-3 border-t pt-4 ${cardBorder}`}>
                <span className={`text-xs ${muted}`}>Status: {showPreview.status}</span>

                {showPreview.featured && (
                  <span className="flex items-center gap-1 text-xs font-semibold text-amber-500">
                    <Star size={13} />
                    Featured
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
