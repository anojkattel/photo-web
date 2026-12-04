import { useCallback, useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from "react";
import { useOutletContext } from "react-router-dom";
import {
  Plus,
  CalendarDays,
  MapPin,
  Clock,
  Pencil,
  Trash2,
  Eye,
  X,
  Star,
  CheckCircle2,
  FileEdit,
  CalendarCheck,
  Upload,
  ImagePlus,
  AlertCircle,
} from "lucide-react";

import {
  type EventContent,
  eventFilterConfig,
  type EventItemModel,
  type EventPaginationFilters,
  INITIAL_EVENTS,
} from "../../UIModel/ui.events.model";
import EventsServices from "../../services/events.services";
import UtilityService, { formatDate } from "../../services/ui.utility.services";
import { getImageURL, handleImageSelection } from "../../utility/image.utility";
import EventPageView from "../../preview.pages/event.preview.page";
import { type ServicePaginationFilters } from "../../UIModel/ui.services.model";
import type { PaginationRequest, PaginationResponse } from "../../utility/ServerPagination";
import ServerPagination from "../../utility/ServerPagination";

type EventHeading = EventContent["header"];

const createEmptyForm = (): EventItemModel => ({
  id: crypto.randomUUID(),
  title: "",
  category: "Wedding",
  time: "",
  venue: "",
  imageURL: "",
  description: "",
  status: "Draft",
  featured: false,
  date: new Date(),
});

function toDateInputValue(date: Date | string | null | undefined): string {
  if (!date) return "";

  const parsedDate = new Date(date);
  if (Number.isNaN(parsedDate.getTime())) return "";

  const year = parsedDate.getFullYear();
  const month = String(parsedDate.getMonth() + 1).padStart(2, "0");
  const day = String(parsedDate.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export default function ManageEvents() {
  const eventServices = useMemo(() => EventsServices(), []);
  const utilityServices = useMemo(() => UtilityService(), []);

  const outletContext = useOutletContext<{ darkMode?: boolean }>();
  const isDark = outletContext?.darkMode ?? false;

  const [events, setEvents] = useState<EventContent | null>(INITIAL_EVENTS);
  const [categories, setCategories] = useState<string[]>([]);

  const [modalOpen, setModalOpen] = useState(false);
  const [previewEvent, setPreviewEvent] = useState<EventItemModel | null>(null);
  const [showPreview, setShowPreview] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<EventItemModel>(createEmptyForm());

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error">("success");
  const [formError, setFormError] = useState("");

  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState("");
  const [imageWithFieldName, setImageWithFieldName] = useState<Record<string, File>>({});

  const [headerBackgroundFile, setHeaderBackgroundFile] = useState<File | null>(null);
  const [headerBackgroundPreview, setHeaderBackgroundPreview] = useState("");
  const [saving, setSaving] = useState(false);

  const card = isDark ? "border-white/10 bg-[#1C1C1C]" : "border-[#EAE8E1] bg-white";

  const cardBorder = isDark ? "border-white/10" : "border-[#EAE8E1]";
  const heading = isDark ? "text-white" : "text-[#22231F]";
  const muted = isDark ? "text-gray-400" : "text-[#88877F]";

  const inputClass = `w-full rounded-xl border px-4 py-3 text-sm outline-none transition focus:border-amber-400 focus:ring-2 focus:ring-amber-400/10 ${
    isDark
      ? "border-white/10 bg-[#252525] text-white placeholder:text-gray-500"
      : "border-[#EAE8E1] bg-[#FAFAF8] text-[#22231F] placeholder:text-gray-400"
  }`;

  const getEventContent = useCallback(async () => {
    try {
      const [eventResult, utilityData] = await Promise.all([
        eventServices.getEventsContent(),
        utilityServices.GetUtilityData(),
      ]);

      setEvents(eventResult);
      setCategories(utilityData?.Events ?? []);
    } catch (error) {
      console.error("Unable to load events:", error);
      setMessageType("error");
      setMessage("Unable to load events content.");
    }
  }, [eventServices, utilityServices]);

  useEffect(() => {
    void getEventContent();
  }, [getEventContent]);

  const fetechEventServices = useCallback(
    async ({
      page,
      pageSize,
      search,
      filters,
    }: PaginationRequest<ServicePaginationFilters>): Promise<
      PaginationResponse<EventItemModel>
    > => {
      return await eventServices.GetEventSericesPage({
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

  const stats = useMemo(() => {
    const eventItems = events?.eventItems ?? [];

    return {
      total: eventItems.length,
      published: eventItems.filter((event) => event.status === "Published").length,
      drafts: eventItems.filter((event) => event.status === "Draft").length,
      featured: eventItems.filter((event) => event.featured).length,
    };
  }, [events]);

  const openAddModal = () => {
    setEditingId(null);
    setForm(createEmptyForm());
    setFormError("");
    setMessage("");
    setSelectedImage(null);
    setImagePreview("");
    setImageWithFieldName({});
    setModalOpen(true);
  };

  const openEditModal = (event: EventItemModel) => {
    setEditingId(event.id);
    setForm({
      ...event,
      date: event.date ? new Date(event.date) : new Date(),
    });
    setFormError("");
    setMessage("");
    setSelectedImage(null);
    setImagePreview("");
    setImageWithFieldName({});
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingId(null);
    setForm(createEmptyForm());
    setFormError("");
    setSelectedImage(null);
    setImagePreview("");
    setImageWithFieldName({});
  };

  const updateForm = (field: keyof EventItemModel, value: EventItemModel[keyof EventItemModel]) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const saveChanges = async (
    eventData: EventContent,
    successMessage = "Event changes saved successfully."
  ): Promise<boolean> => {
    const formData = new FormData();
    formData.append("content", JSON.stringify(eventData));
    console.log("called save");
    Object.entries(imageWithFieldName).forEach(([field, file]) => {
      if (file instanceof File) {
        formData.append(field, file);
      }
    });

    if (headerBackgroundFile) {
      formData.append("headerBackgroundImage", headerBackgroundFile);
    }

    setSaving(true);
    setMessage("");

    try {
      const result = await eventServices.CreateUpdateEventsContent(formData);

      setEvents(result);
      setMessageType("success");
      setMessage(successMessage);

      setImageWithFieldName({});
      setHeaderBackgroundFile(null);

      return true;
    } catch (error) {
      console.error("Failed to save event content:", error);
      setMessageType("error");
      setMessage("Unable to save changes. Please try again.");
      return false;
    } finally {
      setSaving(false);
    }
  };

  const handleSubmit = async (event: ChangeEvent) => {
    event.preventDefault();
    setFormError("");
    setMessage("");

    if (!events) {
      setFormError("Event content has not loaded yet. Please try again.");
      return;
    }

    if (
      !form.title.trim() ||
      !form.date ||
      !form.time ||
      !form.venue.trim() ||
      (!selectedImage && !form.imageURL.trim()) ||
      !form.description.trim()
    ) {
      setFormError("Please complete all required fields.");
      return;
    }

    const existingEvent = editingId
      ? events.eventItems.some((event) => event.id === editingId)
      : false;

    const updatedEvent: EventItemModel = {
      ...form,
      id: editingId ?? form.id,
    };

    const updatedContent: EventContent = {
      ...events,
      eventItems: existingEvent
        ? events.eventItems.map((event) => (event.id === editingId ? updatedEvent : event))
        : [updatedEvent, ...events.eventItems],
    };

    const saved = await saveChanges(
      updatedContent,
      editingId ? "Event updated successfully." : "Event created successfully."
    );

    if (saved) closeModal();
  };

  const deleteEvent = async (id: string) => {
    if (!events) return;

    const confirmed = window.confirm("Are you sure you want to delete this event?");
    if (!confirmed) return;

    const updatedContent: EventContent = {
      ...events,
      eventItems: events.eventItems.filter((event) => event.id !== id),
    };

    await saveChanges(updatedContent, "Event deleted successfully.");
  };

  const toggleFeatured = async (id: string) => {
    if (!events) return;

    const updatedContent: EventContent = {
      ...events,
      eventItems: events.eventItems.map((event) =>
        event.id === id ? { ...event, featured: !event.featured } : event
      ),
    };
    console.log("updated content", updatedContent);
    await saveChanges(updatedContent, "Featured status updated.");
  };

  const toggleStatus = async (id: string) => {
    if (!events) return;

    const updatedContent: EventContent = {
      ...events,
      eventItems: events.eventItems.map((event) =>
        event.id === id
          ? {
              ...event,
              status: event.status === "Published" ? "Draft" : "Published",
            }
          : event
      ),
    };

    await saveChanges(updatedContent, "Publication status updated.");
  };

  const handleImageUpload = (event: ChangeEvent<HTMLInputElement>, id: string) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setImageWithFieldName((previous) => ({
      ...previous,
      [id]: file,
    }));

    handleImageSelection(event, setSelectedImage, setMessage);
  };

  useEffect(() => {
    if (!selectedImage) {
      setImagePreview("");
      return;
    }

    const previewURL = URL.createObjectURL(selectedImage);
    setImagePreview(previewURL);

    return () => URL.revokeObjectURL(previewURL);
  }, [selectedImage]);

  useEffect(() => {
    if (!headerBackgroundFile) {
      setHeaderBackgroundPreview("");
      return;
    }

    const previewURL = URL.createObjectURL(headerBackgroundFile);
    setHeaderBackgroundPreview(previewURL);

    return () => URL.revokeObjectURL(previewURL);
  }, [headerBackgroundFile]);

  const displayImageURL = imagePreview || getImageURL(form.imageURL);

  const handleSectionChange = (
    section: "header" | "footer",
    field: keyof EventHeading,
    value: string
  ) => {
    setEvents((previous) => {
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

  const handleHeaderBackgroundChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setHeaderBackgroundFile(file);
    setMessage("");
    event.target.value = "";
  };

  const saveEventContent = async () => {
    if (events) {
      await saveChanges(events, "Event page content saved successfully.");
    }
  };

  return (
    <div className={`min-h-screen ${isDark ? "text-white" : "text-[#22231F]"}`}>
      {/* Notification */}
      {message && (
        <div
          role="status"
          className={`mb-5 flex items-center gap-3 rounded-xl border p-4 text-sm ${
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
            className="ml-auto text-current"
            aria-label="Dismiss notification"
          >
            <X size={18} />
          </button>
        </div>
      )}

      {/* Page heading and Add Event button */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className={`text-2xl font-bold ${heading}`}>Manage Events</h1>
          <p className={`mt-1 text-sm ${muted}`}>
            Create, edit, and publish your photography events.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-400 px-5 py-3 text-sm font-bold text-black transition hover:bg-amber-300"
        >
          <Plus size={18} />
          Add Event
        </button>
      </div>

      {/* Event page header editor */}
      {events && (
        <section className={`mb-8 rounded-2xl border p-6 shadow-sm ${card}`}>
          <div className="mb-6">
            <h2 className={`text-xl font-bold ${heading}`}>Event Page Header</h2>
            <p className={`mt-1 text-sm ${muted}`}>
              Manage the heading, call-to-action, and background image shown above your public
              events.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <label className="block">
              <span className={`mb-2 block text-sm font-semibold ${heading}`}>Title</span>
              <input
                value={events.header.title}
                onChange={(event) => handleSectionChange("header", "title", event.target.value)}
                className={inputClass}
              />
            </label>

            <label className="block">
              <span className={`mb-2 block text-sm font-semibold ${heading}`}>Subtitle</span>
              <input
                value={events.header.subTitle}
                onChange={(event) => handleSectionChange("header", "subTitle", event.target.value)}
                className={inputClass}
              />
            </label>

            <label className="block md:col-span-2">
              <span className={`mb-2 block text-sm font-semibold ${heading}`}>Description</span>
              <textarea
                rows={4}
                value={events.header.description}
                onChange={(event) =>
                  handleSectionChange("header", "description", event.target.value)
                }
                className={`${inputClass} resize-y`}
              />
            </label>

            <label className="block">
              <span className={`mb-2 block text-sm font-semibold ${heading}`}>Button Text</span>
              <input
                value={events.header.buttonText}
                onChange={(event) =>
                  handleSectionChange("header", "buttonText", event.target.value)
                }
                className={inputClass}
              />
            </label>

            <label className="block">
              <span className={`mb-2 block text-sm font-semibold ${heading}`}>Button Link</span>
              <input
                value={events.header.buttonLink}
                onChange={(event) =>
                  handleSectionChange("header", "buttonLink", event.target.value)
                }
                placeholder="/contact"
                className={inputClass}
              />
            </label>

            <div className="md:col-span-2">
              <label className={`mb-2 block text-sm font-semibold ${heading}`}>
                Header Background Image
              </label>

              <input
                type="file"
                accept="image/*"
                onChange={handleHeaderBackgroundChange}
                className={`block w-full rounded-xl border px-4 py-3 text-sm ${cardBorder} ${
                  isDark ? "bg-[#252525] text-gray-300" : "bg-[#FAFAF8] text-gray-600"
                } file:mr-4 file:rounded-lg file:border-0 file:bg-amber-100 file:px-4 file:py-2 file:font-semibold file:text-amber-800 hover:file:bg-amber-200`}
              />

              <p className={`mt-2 text-xs ${muted}`}>
                Choose an image for the public event page header.
              </p>

              {(headerBackgroundPreview || events.header.imageURL) && (
                <div className="mt-4">
                  <p className={`mb-2 text-sm font-medium ${heading}`}>
                    {headerBackgroundFile ? "Selected image preview" : "Current background image"}
                  </p>

                  <img
                    src={headerBackgroundPreview || getImageURL(events.header.imageURL)}
                    alt="Event header background preview"
                    className="h-56 w-full rounded-xl border border-gray-200 object-cover"
                  />

                  {headerBackgroundFile && (
                    <p className={`mt-2 break-all text-sm ${muted}`}>
                      Selected: {headerBackgroundFile.name}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Statistics */}
      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: "Total Events",
            value: stats.total,
            icon: CalendarDays,
            color: "bg-blue-500/10 text-blue-500",
          },
          {
            label: "Published Events",
            value: stats.published,
            icon: CheckCircle2,
            color: "bg-emerald-500/10 text-emerald-500",
          },
          {
            label: "Draft Events",
            value: stats.drafts,
            icon: FileEdit,
            color: "bg-orange-500/10 text-orange-500",
          },
          {
            label: "Featured Events",
            value: stats.featured,
            icon: Star,
            color: "bg-amber-500/10 text-amber-500",
          },
        ].map((item) => {
          const Icon = item.icon;

          return (
            <div key={item.label} className={`rounded-2xl border p-5 shadow-sm ${card}`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-sm ${muted}`}>{item.label}</p>
                  <h2 className={`mt-2 text-3xl font-bold ${heading}`}>{item.value}</h2>
                </div>

                <div className={`rounded-xl p-3 ${item.color}`}>
                  <Icon size={23} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Events grid */}
      {(events?.eventItems?.length ?? 0 > 0) ? (
        <div>
          <ServerPagination<EventItemModel, EventPaginationFilters>
            fetchPage={fetechEventServices}
            initialFilters={{ category: "", status: "" }}
            filtersConfig={[
              {
                ...eventFilterConfig[0],
                options: (categories ?? []).map((category) => ({
                  label: category,
                  value: category,
                })),
              },
              eventFilterConfig[1],
            ]}
            initialPage={1}
            showSearch
            showControls
            showResultInfo
            paginationPosition="both"
            resultInfoPosition="top"
            darkMode={isDark}
            emptyMessage="No event match your search or filters."
          >
            {({ items: paginatedService }) => (
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 2xl:grid-cols-3">
                {paginatedService.map((event) => (
                  <article
                    key={event.id}
                    className={`group overflow-hidden rounded-2xl border shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl ${card}`}
                  >
                    <div className="relative h-52 overflow-hidden bg-black/10">
                      <img
                        src={getImageURL(event.imageURL)}
                        alt={event.title}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                        onError={(event) => {
                          event.currentTarget.src =
                            "https://placehold.co/900x500/222222/FBBF24?text=Event+Image";
                        }}
                      />

                      <div className="absolute left-4 top-4 flex flex-wrap gap-2">
                        <span className="rounded-full bg-black/70 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur">
                          {event.category}
                        </span>

                        {event.featured && (
                          <span className="flex items-center gap-1 rounded-full bg-amber-400 px-3 py-1.5 text-xs font-bold text-black">
                            <Star size={12} fill="currentColor" />
                            Featured
                          </span>
                        )}
                      </div>

                      <span
                        className={`absolute right-4 top-4 rounded-full px-3 py-1.5 text-xs font-bold ${
                          event.status === "Published"
                            ? "bg-emerald-500 text-white"
                            : "bg-orange-400 text-black"
                        }`}
                      >
                        {event.status}
                      </span>
                    </div>

                    <div className="p-5">
                      <h3 className={`text-lg font-bold ${heading}`}>{event.title}</h3>

                      <p className={`mt-2 line-clamp-2 text-sm leading-6 ${muted}`}>
                        {event.description}
                      </p>

                      <div className={`mt-4 space-y-2 border-t pt-4 ${cardBorder}`}>
                        <div className={`flex items-center gap-2 text-sm ${muted}`}>
                          <CalendarDays size={16} className="text-amber-500" />
                          {formatDate(event.date)}
                        </div>

                        <div className={`flex items-center gap-2 text-sm ${muted}`}>
                          <Clock size={16} className="text-amber-500" />
                          {event.time}
                        </div>

                        <div className={`flex items-center gap-2 text-sm ${muted}`}>
                          <MapPin size={16} className="text-amber-500" />
                          <span className="truncate">{event.venue}</span>
                        </div>
                      </div>

                      <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => setPreviewEvent(event)}
                          className="flex items-center gap-1.5 rounded-lg px-2 py-2 text-sm font-semibold text-amber-500 transition hover:bg-amber-500/10"
                        >
                          <Eye size={16} />
                          Preview
                        </button>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => void toggleFeatured(event.id)}
                            title={event.featured ? "Remove featured" : "Mark featured"}
                            className={`rounded-lg p-2 transition hover:bg-amber-500/10 ${
                              event.featured ? "text-amber-500" : muted
                            }`}
                          >
                            <Star size={17} fill={event.featured ? "currentColor" : "none"} />
                          </button>

                          <button
                            type="button"
                            onClick={() => void toggleStatus(event.id)}
                            title="Change publication status"
                            className={`rounded-lg p-2 transition hover:bg-emerald-500/10 ${muted} hover:text-emerald-500`}
                          >
                            <CalendarCheck size={17} />
                          </button>

                          <button
                            type="button"
                            onClick={() => openEditModal(event)}
                            title="Edit event"
                            className={`rounded-lg p-2 transition hover:bg-blue-500/10 ${muted} hover:text-blue-500`}
                          >
                            <Pencil size={17} />
                          </button>

                          <button
                            type="button"
                            onClick={() => void deleteEvent(event.id)}
                            title="Delete event"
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
            )}
          </ServerPagination>
        </div>
      ) : (
        <div className={`rounded-2xl border p-12 text-center ${card}`}>
          <CalendarDays size={42} className={`mx-auto ${muted}`} />
          <h3 className={`mt-4 text-lg font-bold ${heading}`}>No events found</h3>
          <p className={`mt-2 text-sm ${muted}`}>
            Try changing your search or filters, or create a new event.
          </p>
          <button
            type="button"
            onClick={openAddModal}
            className="mt-5 rounded-xl bg-amber-400 px-5 py-3 text-sm font-bold text-black hover:bg-amber-300"
          >
            <Plus size={16} className="mr-2 inline" />
            Create an Event
          </button>
        </div>
      )}

      {/* Add / Edit event modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/70 p-3 backdrop-blur-sm sm:p-6">
          <div className={`my-auto w-full max-w-3xl rounded-2xl border shadow-2xl ${card}`}>
            <div
              className={`sticky top-0 z-10 flex items-center justify-between rounded-t-2xl border-b p-5 ${card} ${cardBorder}`}
            >
              <div>
                <h2 className={`text-xl font-bold ${heading}`}>
                  {editingId ? "Edit Event" : "Create New Event"}
                </h2>
                <p className={`mt-1 text-sm ${muted}`}>Enter the event details below.</p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                aria-label="Close event form"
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
                    Event Title *
                  </label>
                  <input
                    value={form.title}
                    onChange={(event) => updateForm("title", event.target.value)}
                    placeholder="Enter event title"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={`mb-2 block text-sm font-semibold ${heading}`}>
                    Category *
                  </label>
                  <select
                    value={form.category}
                    onChange={(event) => updateForm("category", event.target.value)}
                    className={inputClass}
                  >
                    {!categories.includes(form.category) && (
                      <option value={form.category}>{form.category}</option>
                    )}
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
                    onChange={(event) => updateForm("status", event.target.value)}
                    className={inputClass}
                  >
                    <option value="Draft">Draft</option>
                    <option value="Published">Published</option>
                  </select>
                </div>

                <div>
                  <label className={`mb-2 block text-sm font-semibold ${heading}`}>
                    Event Date *
                  </label>
                  <input
                    type="date"
                    value={toDateInputValue(form.date)}
                    onChange={(event) =>
                      updateForm(
                        "date",
                        event.target.value ? new Date(`${event.target.value}T12:00:00`) : new Date()
                      )
                    }
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={`mb-2 block text-sm font-semibold ${heading}`}>
                    Event Time *
                  </label>
                  <input
                    type="time"
                    value={form.time}
                    onChange={(event) => updateForm("time", event.target.value)}
                    className={inputClass}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className={`mb-2 block text-sm font-semibold ${heading}`}>
                    Venue / Location *
                  </label>
                  <input
                    value={form.venue}
                    onChange={(event) => updateForm("venue", event.target.value)}
                    placeholder="Enter event location"
                    className={inputClass}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className={`mb-2 block text-sm font-semibold ${heading}`}>
                    Event Image *
                  </label>

                  <label className="group flex cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-amber-400/40 bg-amber-400/[0.03] transition hover:border-amber-400">
                    {displayImageURL ? (
                      <div className="relative h-52 w-full">
                        <img
                          src={displayImageURL}
                          alt="Event preview"
                          className="h-full w-full object-cover"
                        />
                        <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition group-hover:opacity-100">
                          <span className="flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-xs font-bold text-black">
                            <Upload size={15} />
                            Change Image
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center px-5 py-10 text-center">
                        <div className="mb-3 rounded-2xl bg-amber-400/15 p-4 text-amber-500">
                          <ImagePlus size={28} />
                        </div>
                        <span className={`text-sm font-bold ${heading}`}>
                          Click to upload image
                        </span>
                        <span className={`mt-2 text-xs ${muted}`}>JPG, PNG, WEBP or GIF</span>
                      </div>
                    )}

                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                      onChange={(event) => handleImageUpload(event, form.id)}
                      className="hidden"
                    />
                  </label>
                </div>

                <div className="sm:col-span-2">
                  <label className={`mb-2 block text-sm font-semibold ${heading}`}>
                    Event Description *
                  </label>
                  <textarea
                    rows={4}
                    value={form.description}
                    onChange={(event) => updateForm("description", event.target.value)}
                    placeholder="Describe this photography event..."
                    className={`${inputClass} resize-y`}
                  />
                </div>
              </div>

              <label
                className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 ${cardBorder}`}
              >
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(event) => updateForm("featured", event.target.checked)}
                  className="h-4 w-4 accent-amber-400"
                />
                <span>
                  <span className={`block text-sm font-semibold ${heading}`}>
                    Feature this event
                  </span>
                  <span className={`mt-1 block text-xs ${muted}`}>
                    Highlight this event on your website.
                  </span>
                </span>
                <Star size={19} className="ml-auto text-amber-500" />
              </label>

              <div
                className={`flex flex-col-reverse gap-3 border-t pt-5 sm:flex-row sm:justify-end ${cardBorder}`}
              >
                <button
                  type="button"
                  onClick={closeModal}
                  className={`rounded-xl border px-5 py-3 text-sm font-semibold transition hover:border-amber-400 ${cardBorder}`}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-amber-400 px-6 py-3 text-sm font-bold text-black transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? "Saving..." : editingId ? "Update Event" : "Create Event"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Event card preview modal */}
      {previewEvent && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center overflow-y-auto bg-black/80 p-3 backdrop-blur-sm sm:p-6">
          <div className="my-auto w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="relative h-64 sm:h-80">
              <img
                src={getImageURL(previewEvent.imageURL)}
                alt={previewEvent.title}
                className="h-full w-full object-cover"
              />

              <div className="absolute left-4 top-4 flex flex-wrap gap-2">
                <span className="rounded-full bg-black/70 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur">
                  {previewEvent.category}
                </span>

                {previewEvent.featured && (
                  <span className="flex items-center gap-1 rounded-full bg-amber-400 px-3 py-1.5 text-xs font-bold text-black">
                    <Star size={12} fill="currentColor" />
                    Featured
                  </span>
                )}
              </div>

              <span
                className={`absolute right-4 top-4 rounded-full px-3 py-1.5 text-xs font-bold ${
                  previewEvent.status === "Published"
                    ? "bg-emerald-500 text-white"
                    : "bg-orange-400 text-black"
                }`}
              >
                {previewEvent.status}
              </span>
            </div>

            <div className="p-6 text-[#22231F] sm:p-8">
              <span className="text-xs font-bold uppercase tracking-widest text-amber-600">
                {previewEvent.category}
              </span>

              <h2 className="mt-2 text-2xl font-bold sm:text-3xl">{previewEvent.title}</h2>

              <p className="mt-4 leading-7 text-gray-600">{previewEvent.description}</p>

              <div className="mt-6 grid grid-cols-1 gap-4 border-t border-gray-100 pt-5 sm:grid-cols-2">
                <div className="flex items-center gap-3 text-sm text-gray-600">
                  <CalendarDays className="text-amber-500" size={19} />
                  {formatDate(previewEvent.date)}
                </div>

                <div className="flex items-center gap-3 text-sm text-gray-600">
                  <Clock className="text-amber-500" size={19} />
                  {previewEvent.time}
                </div>

                <div className="flex items-center gap-3 text-sm text-gray-600 sm:col-span-2">
                  <MapPin className="text-amber-500" size={19} />
                  {previewEvent.venue}
                </div>
              </div>

              <div className="mt-7 flex justify-end">
                <button
                  type="button"
                  onClick={() => setPreviewEvent(null)}
                  className="rounded-xl bg-[#191919] px-6 py-3 text-sm font-semibold text-white transition hover:bg-amber-400 hover:text-black"
                >
                  Close Preview
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Event page footer editor */}
      {events && (
        <section className={`mb-8 mt-8 rounded-2xl border p-6 shadow-sm ${card}`}>
          <div className="mb-6">
            <h2 className={`text-xl font-bold ${heading}`}>Event Page Footer</h2>
            <p className={`mt-1 text-sm ${muted}`}>
              Edit the call-to-action displayed below public events.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <label className="block">
              <span className={`mb-2 block text-sm font-semibold ${heading}`}>Title</span>
              <input
                value={events.footer.title}
                onChange={(event) => handleSectionChange("footer", "title", event.target.value)}
                className={inputClass}
              />
            </label>

            <label className="block">
              <span className={`mb-2 block text-sm font-semibold ${heading}`}>Subtitle</span>
              <input
                value={events.footer.subTitle}
                onChange={(event) => handleSectionChange("footer", "subTitle", event.target.value)}
                className={inputClass}
              />
            </label>

            <label className="block md:col-span-2">
              <span className={`mb-2 block text-sm font-semibold ${heading}`}>Description</span>
              <textarea
                rows={4}
                value={events.footer.description}
                onChange={(event) =>
                  handleSectionChange("footer", "description", event.target.value)
                }
                className={`${inputClass} resize-y`}
              />
            </label>

            <label className="block">
              <span className={`mb-2 block text-sm font-semibold ${heading}`}>Button Text</span>
              <input
                value={events.footer.buttonText}
                onChange={(event) =>
                  handleSectionChange("footer", "buttonText", event.target.value)
                }
                className={inputClass}
              />
            </label>

            <label className="block">
              <span className={`mb-2 block text-sm font-semibold ${heading}`}>Button Link</span>
              <input
                value={events.footer.buttonLink}
                onChange={(event) =>
                  handleSectionChange("footer", "buttonLink", event.target.value)
                }
                className={inputClass}
              />
            </label>
          </div>
        </section>
      )}

      {/* Sticky save bar */}
      <div className="sticky bottom-4 z-30 mt-8 flex flex-col gap-3 rounded-2xl border border-gray-200 bg-white/95 p-5 shadow-xl backdrop-blur sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="font-bold text-gray-900">Save Event Changes</h3>
          <p className="text-sm text-gray-500">
            Save your event header, events, and footer together.
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={() => setShowPreview(true)}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-amber-600 px-6 py-3 font-semibold text-amber-700 transition hover:bg-amber-50"
          >
            <Eye size={18} />
            Preview Page
          </button>

          <button
            type="button"
            onClick={() => void saveEventContent()}
            disabled={saving || !events}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-600 px-8 py-3 font-semibold text-white shadow-lg shadow-amber-200 transition hover:bg-amber-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? (
              <>
                <span className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                Saving...
              </>
            ) : (
              <>
                <span>Save Changes</span>
                <span>→</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Full event page preview */}
      {showPreview && events && (
        <div
          className="fixed inset-0 z-[200] flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm sm:p-6"
          onClick={() => setShowPreview(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Events page preview"
            className="relative flex h-[92vh] w-full max-w-7xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex shrink-0 items-center justify-between border-b border-gray-200 bg-white px-5 py-3">
              <div>
                <h2 className="font-bold text-gray-900">Events Page Preview</h2>
                <p className="text-xs text-gray-500">
                  Previewing your current edits. Changes are not saved yet.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowPreview(false)}
                aria-label="Close page preview"
                className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 hover:text-gray-900"
              >
                <X size={21} />
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto">
              <EventPageView eventContent={events} preview={true} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
