import { useCallback, useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from "react";
import { useOutletContext } from "react-router-dom";
import {
  Plus,
  Pencil,
  Trash2,
  Upload,
  ImagePlus,
  X,
  Save,
  Eye,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

import ServicesServices from "../../services/services.services";
import {
  INITIAL_SERVICES_CONTENT,
  navItems,
  serviceFilterConfig,
  type ServiceHighlight,
  type ServiceItemModel,
  type ServicePackage,
  type ServicePaginationFilters,
  type ServiceProcessStep,
  type ServicesContent,
} from "../../UIModel/ui.services.model";
import { getImageURL, handleImageSelection } from "../../utility/image.utility";
import ServicePageView from "../../preview.pages/services.preview.page";
import UtilityService from "../../services/ui.utility.services";
import type { PaginationRequest, PaginationResponse } from "../../utility/ServerPagination";
import ServerPagination from "../../utility/ServerPagination";
import { CgOptions } from "react-icons/cg";

type SectionKey =
  | "header"
  | "introduction"
  | "highlights"
  | "services"
  | "process"
  | "packages"
  | "footer";

type MessageType = "success" | "error";

const createId = () => crypto.randomUUID();

const emptyService = (): ServiceItemModel => ({
  id: createId(),
  title: "",
  category: "",
  description: "",
  imageURL: "",
  duration: "",
  isPublic: false,
  price: "",
  shortDescription: "",
  features: [],
});

const emptyPackage = (): ServicePackage => ({
  id: createId(),
  isPublic: true,
  popular: false,
  name: "",
  price: "",
  description: "",
  features: [],
});

export default function ManageServices() {
  const servicesApi = useMemo(() => ServicesServices(), []);
  const utilityServices = useMemo(() => UtilityService(), []);

  const outletContext = useOutletContext<{ darkMode: boolean }>();
  const darkMode = outletContext?.darkMode ?? false;

  const [content, setContent] = useState<ServicesContent | null>(null);
  const [categories, setCategories] = useState<string[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<MessageType>("success");

  const [activeSection, setActiveSection] = useState<SectionKey>("header");

  const [serviceModalOpen, setServiceModalOpen] = useState(false);
  const [editingServiceId, setEditingServiceId] = useState<string | null>(null);
  const [serviceForm, setServiceForm] = useState<ServiceItemModel>(emptyService());

  const [selectedServiceImage, setSelectedServiceImage] = useState<File | null>(null);
  const [serviceImagePreview, setServiceImagePreview] = useState("");
  const [serviceImageFiles, setServiceImageFiles] = useState<Record<string, File>>({});

  const [headerBackgroundFile, setHeaderBackgroundFile] = useState<File | null>(null);
  const [headerBackgroundPreview, setHeaderBackgroundPreview] = useState("");

  const [showPreview, setShowPreview] = useState(false);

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

  const sectionClass = `rounded-2xl border p-5 shadow-sm sm:p-6 ${card}`;

  const showMessage = (type: MessageType, text: string) => {
    setMessageType(type);
    setMessage(text);
  };

  const getNextHighlightId = (highlights: ServiceHighlight[]): number => {
    return Math.max(0, ...highlights.map((highlight) => highlight.id)) + 1;
  };

  const handleAddHighlight = () => {
    setContent((previous) => {
      if (!previous) return previous;

      const newHighlight: ServiceHighlight = {
        id: getNextHighlightId(previous.highlights),
        title: "",
        description: "",
      };

      return {
        ...previous,
        highlights: [...previous.highlights, newHighlight],
      };
    });
  };

  const handleAddProcessStep = () => {
    setContent((previous) => {
      if (!previous) return previous;

      const newProcess: ServiceProcessStep = {
        id: getNextHighlightId(previous.process),
        title: "",
        description: "",
      };

      return {
        ...previous,
        process: [...previous.process, newProcess],
      };
    });
  };

  /* -------------------- Load content -------------------- */

  const getServicesContent = useCallback(async () => {
    setLoading(true);

    try {
      const result = await servicesApi.getServicesContent();

      setContent({
        ...INITIAL_SERVICES_CONTENT,
        ...result,
        header: {
          ...INITIAL_SERVICES_CONTENT.header,
          ...result?.header,
        },
        introduction: {
          ...INITIAL_SERVICES_CONTENT.introduction,
          ...result?.introduction,
        },
        highlights: result?.highlights ?? [],
        services: result?.services ?? [],
        process: result?.process ?? [],
        packages: result?.packages ?? [],
        footer: {
          ...INITIAL_SERVICES_CONTENT.footer,
          ...result?.footer,
        },
      });

      const catResult = await utilityServices.GetUtilityData();
      setCategories(catResult?.Categories ?? []);
    } catch (error) {
      console.error("Failed to load services content:", error);

      setContent(INITIAL_SERVICES_CONTENT);
      showMessage(
        "error",
        "Unable to load services content. You can still edit the initial content."
      );
    } finally {
      setLoading(false);
    }
  }, [servicesApi, utilityServices]);

  useEffect(() => {
    void getServicesContent();
  }, [getServicesContent]);

  const fetchServicePage = useCallback(
    async ({
      page,
      pageSize,
      search,
      filters,
    }: PaginationRequest<ServicePaginationFilters>): Promise<
      PaginationResponse<ServiceItemModel>
    > => {
      return await servicesApi.GetServicePhotoPage({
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

  /* -------------------- Content updates -------------------- */

  const updateSection = (
    section: "header" | "introduction" | "footer",
    field: string,
    value: string
  ) => {
    setContent((previous) => {
      if (!previous) return previous;

      return {
        ...previous,
        [section]: {
          ...previous[section],
          [field]: value,
        },
      };
    });
  };

  const updateArrayItem = (
    section: "highlights" | "process" | "packages",
    id: string | number,
    field: string,
    value: string | string[] | boolean
  ) => {
    setContent((previous) => {
      if (!previous) return previous;

      return {
        ...previous,
        [section]: previous[section].map((item) =>
          item.id === id ? { ...item, [field]: value } : item
        ),
      };
    });
  };

  const removeArrayItem = (section: "highlights" | "process" | "packages", id: string | number) => {
    setContent((previous) => {
      if (!previous) return previous;

      return {
        ...previous,
        [section]: previous[section].filter((item) => item.id !== id),
      };
    });
  };

  /* -------------------- Image upload -------------------- */

  const handleHeaderBackgroundChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    handleImageSelection(event, setHeaderBackgroundFile, setMessage);
    event.target.value = "";
  };

  const handleServiceImageUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setServiceImageFiles((previous) => ({
      ...previous,
      [serviceForm.id]: file,
    }));
    handleImageSelection(event, setSelectedServiceImage, setMessage);
  };

  useEffect(() => {
    if (!headerBackgroundFile) {
      setHeaderBackgroundPreview("");
      return;
    }

    const previewURL = URL.createObjectURL(headerBackgroundFile);
    setHeaderBackgroundPreview(previewURL);

    return () => URL.revokeObjectURL(previewURL);
  }, [headerBackgroundFile]);

  useEffect(() => {
    if (!selectedServiceImage) {
      setServiceImagePreview("");
      return;
    }

    const previewURL = URL.createObjectURL(selectedServiceImage);
    setServiceImagePreview(previewURL);

    return () => URL.revokeObjectURL(previewURL);
  }, [selectedServiceImage]);

  const headerImage =
    headerBackgroundPreview ||
    (content?.header.imageURL ? getImageURL(content.header.imageURL) : "");

  const serviceImage =
    serviceImagePreview || (serviceForm.imageURL ? getImageURL(serviceForm.imageURL) : "");

  /* -------------------- Service modal -------------------- */

  const openAddService = () => {
    const newService = emptyService();

    setEditingServiceId(null);
    setServiceForm(newService);
    setSelectedServiceImage(null);
    setServiceImagePreview("");
    setServiceModalOpen(true);
  };

  const openEditService = (service: ServiceItemModel) => {
    setEditingServiceId(service.id);
    setServiceForm({
      ...service,
      features: [...(service.features ?? [])],
    });
    setSelectedServiceImage(null);
    setServiceImagePreview("");
    setServiceModalOpen(true);
  };

  const closeServiceModal = () => {
    setServiceModalOpen(false);
    setEditingServiceId(null);
    setServiceForm(emptyService());
    setSelectedServiceImage(null);
    setServiceImagePreview("");
  };

  const updateServiceForm = (field: keyof ServiceItemModel, value: string | string[]) => {
    setServiceForm((previous) => ({ ...previous, [field]: value }));
  };

  const submitServiceForm = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!content) return;

    if (
      !serviceForm.title.trim() ||
      !serviceForm.category.trim() ||
      !serviceForm.description.trim() ||
      (!serviceForm.imageURL && !selectedServiceImage)
    ) {
      showMessage("error", "Complete the required fields and upload a service photo.");
      return;
    }

    const updatedService: ServiceItemModel = {
      ...serviceForm,
      features: serviceForm.features.filter((feature) => feature.trim()),
    };

    const exists = content.services.some((service) => service.id === editingServiceId);

    const updatedContent = {
      ...content,
      services: exists
        ? content.services.map((service) =>
            service.id === editingServiceId ? updatedService : service
          )
        : [updatedService, ...content.services],
    };

    // Update the UI state.
    setContent(updatedContent);

    // Save the new content, not the stale `content` state.
    saveChanges(updatedContent);

    closeServiceModal();
    showMessage(
      "success",
      exists
        ? "Service updated. Save changes to persist it."
        : "Service added to the page. Save changes to persist it."
    );
  };

  const deleteService = (id: string) => {
    if (!window.confirm("Are you sure you want to delete this service?")) {
      return;
    }

    if (!content) return;

    const updatedContent = {
      ...content,
      services: content.services.filter((service) => service.id !== id),
    };

    setContent(updatedContent);

    setServiceImageFiles((previous) => {
      const next = { ...previous };
      delete next[id];
      return next;
    });

    saveChanges(updatedContent);
  };

  /* -------------------- Save content -------------------- */

  const saveChanges = async (contentToSave = content) => {
    if (!contentToSave) return;

    setSaving(true);
    setMessage("");
    const formData = new FormData();
    formData.append("content", JSON.stringify(contentToSave));

    Object.entries(serviceImageFiles).forEach(([fieldName, file]) => {
      if (file instanceof File) {
        formData.append(fieldName, file);
      }
    });

    if (headerBackgroundFile) {
      formData.append("headerBackgroundImage", headerBackgroundFile);
    }

    try {
      const result = await servicesApi.CreateUpdateServicesContent(formData);

      setContent({
        ...INITIAL_SERVICES_CONTENT,
        ...result,
        header: {
          ...INITIAL_SERVICES_CONTENT.header,
          ...result?.header,
        },
        introduction: {
          ...INITIAL_SERVICES_CONTENT.introduction,
          ...result?.introduction,
        },
        highlights: result?.highlights ?? [],
        services: result?.services ?? [],
        process: result?.process ?? [],
        packages: result?.packages ?? [],
        footer: {
          ...INITIAL_SERVICES_CONTENT.footer,
          ...result?.footer,
        },
      });

      setHeaderBackgroundFile(null);
      setHeaderBackgroundPreview("");
      setServiceImageFiles({});
      setSelectedServiceImage(null);
      setServiceImagePreview("");

      showMessage("success", "Services page changes saved successfully.");
    } catch (error) {
      console.error("Failed to save services content:", error);
      showMessage("error", "Unable to save services page changes. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  /* -------------------- Reusable fields -------------------- */

  const textInput = (
    label: string,
    value: string,
    onChange: (value: string) => void,
    placeholder = ""
  ) => (
    <label className="block">
      <span className={`mb-2 block text-sm font-semibold ${heading}`}>{label}</span>
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className={inputClass}
      />
    </label>
  );

  const textarea = (label: string, value: string, onChange: (value: string) => void, rows = 4) => (
    <label className="block">
      <span className={`mb-2 block text-sm font-semibold ${heading}`}>{label}</span>
      <textarea
        rows={rows}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={`${inputClass} resize-y`}
      />
    </label>
  );

  if (loading) {
    return (
      <div className={`flex min-h-[50vh] items-center justify-center ${heading}`}>
        <span className="flex items-center gap-3 text-sm">
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-amber-500 border-t-transparent" />
          Loading services content...
        </span>
      </div>
    );
  }

  if (!content) return null;

  return (
    <div className={`min-h-screen ${heading}`}>
      {/* Notification */}
      {message && (
        <div
          role="status"
          className={`mb-6 flex items-center gap-3 rounded-xl border p-4 text-sm ${
            messageType === "success"
              ? "border-green-200 bg-green-50 text-green-700 dark:border-green-500/20 dark:bg-green-500/10 dark:text-green-400"
              : "border-red-200 bg-red-50 text-red-700 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-400"
          }`}
        >
          {messageType === "success" ? <CheckCircle2 size={19} /> : <AlertCircle size={19} />}
          <span>{message}</span>
          <button
            type="button"
            onClick={() => setMessage("")}
            className="ml-auto"
            aria-label="Dismiss notification"
          >
            <X size={18} />
          </button>
        </div>
      )}

      {/* Page heading */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-amber-500">
            Website Content
          </p>
          <h1 className={`mt-2 text-2xl font-bold sm:text-3xl ${heading}`}>Manage Services Page</h1>
          <p className={`mt-2 text-sm ${muted}`}>
            Edit the content and photos displayed on your public services page.
          </p>
        </div>
      </div>

      {/* Section navigation */}
      <div className={`mb-6 flex gap-2 overflow-x-auto rounded-2xl border p-2 ${card}`}>
        {navItems.map((item) => {
          const Icon = item.icon;

          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setActiveSection(item.key)}
              className={`flex shrink-0 items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                activeSection === item.key
                  ? "bg-amber-400 text-black"
                  : `${muted} hover:bg-amber-400/10 hover:text-amber-500`
              }`}
            >
              <Icon size={16} />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* HEADER */}
      {activeSection === "header" && (
        <section className={sectionClass}>
          <h2 className={`text-xl font-bold ${heading}`}>Services Page Header</h2>
          <p className={`mt-1 text-sm ${muted}`}>
            Edit the hero text, call-to-action, and background photo.
          </p>

          <div className="mt-6 grid gap-5 md:grid-cols-2">
            {textInput("Eyebrow", content.header.eyebrow, (value) =>
              updateSection("header", "eyebrow", value)
            )}
            {textInput("Title", content.header.title, (value) =>
              updateSection("header", "title", value)
            )}

            <div className="md:col-span-2">
              {textarea("Description", content.header.description, (value) =>
                updateSection("header", "description", value)
              )}
            </div>

            {textInput("Button Text", content.header.buttonText, (value) =>
              updateSection("header", "buttonText", value)
            )}
            {textInput("Button Link", content.header.buttonLink, (value) =>
              updateSection("header", "buttonLink", value)
            )}

            <div className="md:col-span-2">
              <span className={`mb-2 block text-sm font-semibold ${heading}`}>
                Header Background Photo
              </span>

              <label className="group flex cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-amber-400/40 bg-amber-400/[0.03] transition hover:border-amber-400">
                {headerImage ? (
                  <div className="relative h-56 w-full">
                    <img
                      src={headerImage}
                      alt="Services header"
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition group-hover:opacity-100">
                      <span className="flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-xs font-bold text-black">
                        <Upload size={15} /> Change Photo
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center px-5 py-10 text-center">
                    <ImagePlus size={30} className="mb-3 text-amber-500" />
                    <span className={`text-sm font-bold ${heading}`}>Upload header photo</span>
                    <span className={`mt-2 text-xs ${muted}`}>JPG, PNG, WEBP or AVIF</span>
                  </div>
                )}

                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  onChange={handleHeaderBackgroundChange}
                  className="hidden"
                />
              </label>

              {headerBackgroundFile && (
                <p className={`mt-2 text-xs ${muted}`}>Selected: {headerBackgroundFile.name}</p>
              )}
            </div>
          </div>
        </section>
      )}

      {/* INTRODUCTION */}
      {activeSection === "introduction" && (
        <section className={sectionClass}>
          <h2 className={`text-xl font-bold ${heading}`}>Introduction Section</h2>
          <p className={`mt-1 text-sm ${muted}`}>Edit the introduction shown below the hero.</p>

          <div className="mt-6 grid gap-5 md:grid-cols-2">
            {textInput("Eyebrow", content.introduction.eyebrow, (value) =>
              updateSection("introduction", "eyebrow", value)
            )}
            {textInput("Title", content.introduction.title, (value) =>
              updateSection("introduction", "title", value)
            )}

            <div className="md:col-span-2">
              {textarea("Description", content.introduction.description, (value) =>
                updateSection("introduction", "description", value)
              )}
            </div>
          </div>
        </section>
      )}

      {/* HIGHLIGHTS */}
      {activeSection === "highlights" && (
        <section className={sectionClass}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className={`text-xl font-bold ${heading}`}>Service Highlights</h2>
              <p className={`mt-1 text-sm ${muted}`}>Add and edit the highlights on the page.</p>
            </div>

            <button
              type="button"
              onClick={handleAddHighlight}
              className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-bold text-black"
            >
              <Plus size={16} /> Add Highlight
            </button>
          </div>

          <div className="mt-6 space-y-4">
            {content.highlights.map((item, index) => (
              <div key={item.id} className={`rounded-xl border p-4 ${cardBorder}`}>
                <div className="mb-4 flex items-center justify-between">
                  <span className={`text-sm font-bold ${heading}`}>Highlight {index + 1}</span>
                  <button
                    type="button"
                    onClick={() => removeArrayItem("highlights", item.id)}
                    className="rounded-lg p-2 text-red-500 hover:bg-red-500/10"
                    aria-label="Delete highlight"
                  >
                    <Trash2 size={17} />
                  </button>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  {textInput("Title", item.title, (value) =>
                    updateArrayItem("highlights", item.id, "title", value)
                  )}
                  {textInput("Description", item.description, (value) =>
                    updateArrayItem("highlights", item.id, "description", value)
                  )}
                </div>
              </div>
            ))}

            {content.highlights.length === 0 && (
              <p className={`rounded-xl border border-dashed p-8 text-center text-sm ${muted}`}>
                No highlights added yet.
              </p>
            )}
          </div>
        </section>
      )}

      {/* SERVICES */}
      {activeSection === "services" && (
        <section className={sectionClass}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className={`text-xl font-bold ${heading}`}>Photography Services</h2>
              <p className={`mt-1 text-sm ${muted}`}>
                Add services and upload a photo for each one.
              </p>
            </div>

            <button
              type="button"
              onClick={openAddService}
              className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-bold text-black"
            >
              <Plus size={16} /> Add Service
            </button>
          </div>

          {content.services.length > 0 ? (
            <div>
              <ServerPagination<ServiceItemModel, ServicePaginationFilters>
                fetchPage={fetchServicePage}
                initialFilters={{
                  category: "",
                  status: "",
                }}
                filtersConfig={[
                  {
                    ...serviceFilterConfig[0],
                    options: (categories ?? []).map((category) => ({
                      label: category,
                      value: category,
                    })),
                  },
                  serviceFilterConfig[1],
                ]}
                initialPage={1}
                showSearch
                showControls
                showResultInfo
                paginationPosition="both"
                resultInfoPosition="top"
                darkMode={darkMode}
                emptyMessage="No photographs match your search or filters."
              >
                {({ items: paginatedService }) => (
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
                    {paginatedService.map((service) => (
                      <article
                        key={service.id}
                        className={`overflow-hidden rounded-2xl border ${cardBorder}`}
                      >
                        {/* Service Image */}
                        <div className="relative h-48 bg-black/5">
                          {service.imageURL ? (
                            <img
                              src={getImageURL(service.imageURL)}
                              alt={service.title}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className={`flex h-full items-center justify-center ${muted}`}>
                              <ImagePlus size={30} />
                            </div>
                          )}

                          {/* Public / Hidden Status */}
                          <span
                            className={`absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold shadow-md ${
                              service.isPublic
                                ? "bg-emerald-500 text-white"
                                : "bg-gray-700 text-white"
                            }`}
                          >
                            <span
                              className={`h-2 w-2 rounded-full ${
                                service.isPublic ? "bg-white" : "bg-gray-300"
                              }`}
                            />
                            {service.isPublic ? "Public" : "Hidden"}
                          </span>
                        </div>

                        <div className="p-4">
                          <p className="text-xs font-bold uppercase tracking-wide text-amber-500">
                            {service.category}
                          </p>

                          <h3 className={`mt-2 font-bold ${heading}`}>{service.title}</h3>

                          <p className={`mt-2 line-clamp-3 text-sm leading-6 ${muted}`}>
                            {service.description}
                          </p>

                          {/* Price and Duration */}
                          <div
                            className={`mt-4 grid grid-cols-2 gap-3 border-y py-3 ${cardBorder}`}
                          >
                            <div className="min-w-0">
                              <p className={`text-xs font-medium ${muted}`}>Price</p>
                              <p className="mt-1 truncate text-sm font-bold text-amber-500">
                                {service.price || "Price on request"}
                              </p>
                            </div>

                            <div className={`min-w-0 border-l pl-3 ${cardBorder}`}>
                              <p className={`text-xs font-medium ${muted}`}>Duration</p>
                              <p className={`mt-1 truncate text-sm font-semibold ${heading}`}>
                                {service.duration || "Not specified"}
                              </p>
                            </div>
                          </div>

                          {/* Actions */}
                          <div className="mt-4 flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => openEditService(service)}
                              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold text-amber-600 hover:bg-amber-500/10"
                            >
                              <Pencil size={15} /> Edit
                            </button>

                            <button
                              type="button"
                              onClick={() => deleteService(service.id)}
                              className="rounded-lg p-2 text-red-500 hover:bg-red-500/10"
                              aria-label={`Delete ${service.title}`}
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </ServerPagination>
            </div>
          ) : (
            <div className={`mt-6 rounded-xl border border-dashed p-10 text-center ${cardBorder}`}>
              <ImagePlus size={34} className={`mx-auto ${muted}`} />
              <p className={`mt-3 text-sm ${muted}`}>No services added yet.</p>
              <button
                type="button"
                onClick={openAddService}
                className="mt-4 rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-bold text-black"
              >
                Add your first service
              </button>
            </div>
          )}
        </section>
      )}

      {/* PROCESS */}
      {activeSection === "process" && (
        <section className={sectionClass}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className={`text-xl font-bold ${heading}`}>Our Process</h2>
              <p className={`mt-1 text-sm ${muted}`}>Manage the steps shown to clients.</p>
            </div>

            <button
              type="button"
              onClick={handleAddProcessStep}
              className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-bold text-black"
            >
              <Plus size={16} /> Add Step
            </button>
          </div>

          <div className="mt-6 space-y-4">
            {content.process.map((item, index) => (
              <div key={item.id} className={`rounded-xl border p-4 ${cardBorder}`}>
                <div className="mb-4 flex items-center justify-between">
                  <span className={`text-sm font-bold ${heading}`}>Step {index + 1}</span>
                  <button
                    type="button"
                    onClick={() => removeArrayItem("process", item.id)}
                    className="rounded-lg p-2 text-red-500 hover:bg-red-500/10"
                    aria-label="Delete process step"
                  >
                    <Trash2 size={17} />
                  </button>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  {textInput("Title", item.title, (value) =>
                    updateArrayItem("process", item.id, "title", value)
                  )}
                  {textInput("Description", item.description, (value) =>
                    updateArrayItem("process", item.id, "description", value)
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* PACKAGES */}
      {activeSection === "packages" && (
        <section className={sectionClass}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className={`text-xl font-bold ${heading}`}>Service Packages</h2>
              <p className={`mt-1 text-sm ${muted}`}>Edit package names, prices, and features.</p>
            </div>

            <button
              type="button"
              onClick={() =>
                setContent((previous) =>
                  previous
                    ? {
                        ...previous,
                        packages: [...previous.packages, emptyPackage()],
                      }
                    : previous
                )
              }
              className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-bold text-black"
            >
              <Plus size={16} /> Add Package
            </button>
          </div>

          <div className="mt-6 grid gap-5 xl:grid-cols-2">
            {content.packages.map((item, index) => (
              <div key={item.id} className={`rounded-xl border p-4 ${cardBorder}`}>
                <div className="mb-4 flex items-center justify-between">
                  <span className={`text-sm font-bold ${heading}`}>Package {index + 1}</span>
                  <button
                    type="button"
                    onClick={() => removeArrayItem("packages", item.id)}
                    className="rounded-lg p-2 text-red-500 hover:bg-red-500/10"
                    aria-label="Delete package"
                  >
                    <Trash2 size={17} />
                  </button>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  {textInput("Package Name", item.name, (value) =>
                    updateArrayItem("packages", item.id, "name", value)
                  )}
                  {textInput("Price", item.price, (value) =>
                    updateArrayItem("packages", item.id, "price", value)
                  )}

                  <div className="sm:col-span-2">
                    {textarea(
                      "Description",
                      item.description,
                      (value) => updateArrayItem("packages", item.id, "description", value),
                      3
                    )}
                  </div>

                  <label className="block sm:col-span-2">
                    <span className={`mb-2 block text-sm font-semibold ${heading}`}>
                      Features (one per line)
                    </span>
                    <textarea
                      rows={4}
                      value={item.features.join("\n")}
                      onChange={(event) =>
                        updateArrayItem(
                          "packages",
                          item.id,
                          "features",
                          event.target.value.split("\n")
                        )
                      }
                      className={`${inputClass} resize-y`}
                    />
                  </label>

                  <div className="flex flex-wrap gap-5 sm:col-span-2">
                    <label className="flex cursor-pointer items-center gap-3">
                      <input
                        type="checkbox"
                        checked={item.isPublic ?? false}
                        onChange={(event) =>
                          updateArrayItem("packages", item.id, "isPublic", event.target.checked)
                        }
                        className="h-4 w-4 accent-amber-400"
                      />
                      <span className={`text-sm font-medium ${heading}`}>
                        Public — show this package on the website
                      </span>
                    </label>

                    <label className="flex cursor-pointer items-center gap-3">
                      <input
                        type="checkbox"
                        checked={item.popular ?? false}
                        onChange={(event) =>
                          updateArrayItem("packages", item.id, "popular", event.target.checked)
                        }
                        className="h-4 w-4 accent-amber-400"
                      />
                      <span className={`text-sm font-medium ${heading}`}>
                        Popular — highlight this package
                      </span>
                    </label>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* FOOTER CTA */}
      {activeSection === "footer" && (
        <section className={sectionClass}>
          <h2 className={`text-xl font-bold ${heading}`}>Bottom Call to Action</h2>
          <p className={`mt-1 text-sm ${muted}`}>
            Edit the call-to-action section at the bottom of the public services page.
          </p>

          <div className="mt-6 grid gap-5 md:grid-cols-2">
            {textInput("Eyebrow", content.footer.eyebrow, (value) =>
              updateSection("footer", "eyebrow", value)
            )}
            {textInput("Title", content.footer.title, (value) =>
              updateSection("footer", "title", value)
            )}

            <div className="md:col-span-2">
              {textarea("Description", content.footer.description, (value) =>
                updateSection("footer", "description", value)
              )}
            </div>

            {textInput("Button Text", content.footer.buttonText, (value) =>
              updateSection("footer", "buttonText", value)
            )}
            {textInput("Button Link", content.footer.buttonLink, (value) =>
              updateSection("footer", "buttonLink", value)
            )}
          </div>
        </section>
      )}

      {/* Sticky save bar */}
      <div
        className={`sticky bottom-4 z-30 mt-8 flex flex-col gap-3 rounded-2xl border p-4 shadow-xl backdrop-blur sm:flex-row sm:items-center sm:justify-between ${card}`}
      >
        <div>
          <h3 className={`font-bold ${heading}`}>Save Services Page</h3>
          <p className={`mt-1 text-sm ${muted}`}>
            Save your text, service cards, and uploaded photos together.
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={() => setShowPreview(true)}
            className={`inline-flex items-center justify-center gap-2 rounded-xl border px-5 py-3 text-sm font-semibold hover:border-amber-400 ${cardBorder}`}
          >
            <Eye size={17} /> Preview Content
          </button>

          <button
            type="button"
            onClick={() => void saveChanges()}
            disabled={saving}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-500 px-6 py-3 text-sm font-bold text-black hover:bg-amber-400 disabled:opacity-60"
          >
            <Save size={17} /> {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </div>

      {/* Add/edit service modal */}
      {serviceModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/70 p-3 backdrop-blur-sm sm:p-6">
          <div
            className={`my-auto w-full max-w-3xl overflow-hidden rounded-2xl border shadow-2xl ${card}`}
          >
            <div className={`flex items-center justify-between border-b p-5 ${cardBorder}`}>
              <div>
                <h2 className={`text-xl font-bold ${heading}`}>
                  {editingServiceId ? "Edit Service" : "Add Service"}
                </h2>
                <p className={`mt-1 text-sm ${muted}`}>
                  Enter the service details and upload its photo.
                </p>
              </div>

              <button
                type="button"
                onClick={closeServiceModal}
                className={`rounded-lg p-2 ${muted} hover:bg-red-500/10 hover:text-red-500`}
                aria-label="Close service editor"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={submitServiceForm} className="space-y-5 p-5 sm:p-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  {textInput(
                    "Service Title *",
                    serviceForm.title,
                    (value) => updateServiceForm("title", value),
                    "e.g. Wedding Photography"
                  )}
                </div>

                {/* Category dropdown */}
                <label className="block">
                  <span className={`mb-2 block text-sm font-semibold ${heading}`}>Category *</span>

                  <select
                    required
                    value={serviceForm.category}
                    onChange={(event) => updateServiceForm("category", event.target.value)}
                    className={`${inputClass} cursor-pointer`}
                  >
                    <option value="" disabled>
                      Select a category
                    </option>

                    {/* Keep the saved category selectable if it isn't in the current utility list. */}
                    {serviceForm.category && !(categories ?? []).includes(serviceForm.category) && (
                      <option value={serviceForm.category}>{serviceForm.category}</option>
                    )}

                    {(categories ?? []).map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </label>

                <div className="sm:col-span-2">
                  {textarea("Description *", serviceForm.description, (value) =>
                    updateServiceForm("description", value)
                  )}
                </div>

                <div className="sm:col-span-2">
                  <span className={`mb-2 block text-sm font-semibold ${heading}`}>
                    Service Photo *
                  </span>

                  <label className="group flex cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-amber-400/40 bg-amber-400/[0.03] transition hover:border-amber-400">
                    {serviceImage ? (
                      <div className="relative h-56 w-full">
                        <img
                          src={serviceImage}
                          alt="Service preview"
                          className="h-full w-full object-cover"
                        />
                        <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition group-hover:opacity-100">
                          <span className="flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-xs font-bold text-black">
                            <Upload size={15} /> Change Photo
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center px-5 py-10 text-center">
                        <ImagePlus size={30} className="mb-3 text-amber-500" />
                        <span className={`text-sm font-bold ${heading}`}>Upload service photo</span>
                        <span className={`mt-2 text-xs ${muted}`}>JPG, PNG, WEBP or AVIF</span>
                      </div>
                    )}

                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/avif"
                      onChange={handleServiceImageUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                <label className="block sm:col-span-2">
                  <span className={`mb-2 block text-sm font-semibold ${heading}`}>
                    Features (one per line)
                  </span>
                  <textarea
                    rows={4}
                    value={serviceForm.features.join("\n")}
                    onChange={(event) =>
                      updateServiceForm("features", event.target.value.split("\n"))
                    }
                    className={`${inputClass} resize-y`}
                    placeholder={"Pre-session consultation\nEdited high-resolution photos"}
                  />
                </label>

                <label className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={serviceForm.isPublic ?? false}
                    onChange={(event) =>
                      setServiceForm((current) => ({
                        ...current,
                        isPublic: event.target.checked,
                      }))
                    }
                    className="h-4 w-4 accent-amber-400"
                  />
                  <span>Public — show this service on the website</span>
                </label>

                <div className="sm:col-span-2">
                  {textInput(
                    "Starting Price *",
                    serviceForm.price,
                    (value) => updateServiceForm("price", value),
                    "e.g. $670"
                  )}
                </div>

                <div className="sm:col-span-2">
                  {textInput(
                    "Session duration *",
                    serviceForm.duration,
                    (value) => updateServiceForm("duration", value),
                    "e.g. Full Day"
                  )}
                </div>
              </div>

              <div
                className={`flex flex-col-reverse gap-3 border-t pt-5 sm:flex-row sm:justify-end ${cardBorder}`}
              >
                <button
                  type="button"
                  onClick={closeServiceModal}
                  className={`rounded-xl border px-5 py-3 text-sm font-semibold ${cardBorder} hover:border-amber-400`}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="rounded-xl bg-amber-400 px-6 py-3 text-sm font-bold text-black hover:bg-amber-300"
                >
                  {editingServiceId ? "Update Service" : "Add Service"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Preview modal */}
      {showPreview && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-3 backdrop-blur-sm sm:p-6"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setShowPreview(false);
            }
          }}
        >
          <div className="max-h-[92vh] w-full max-w-5xl overflow-y-auto rounded-2xl bg-white text-gray-900 shadow-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-200 bg-white px-5 py-4">
              <div>
                <h2 className="font-bold">Services Page Preview</h2>
                <p className="text-xs text-gray-500">Preview of your current unsaved content</p>
              </div>

              <button
                type="button"
                onClick={() => setShowPreview(false)}
                className="rounded-lg px-3 py-2 text-sm font-semibold text-gray-600 hover:bg-gray-100"
              >
                Close
              </button>
            </div>

            <ServicePageView content={content} preview={showPreview} />
          </div>
        </div>
      )}
    </div>
  );
}
