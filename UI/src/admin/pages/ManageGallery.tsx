import { useCallback, useEffect, useMemo, useState, type ChangeEvent } from "react";
import { useOutletContext } from "react-router-dom";
import {
  Plus,
  Images,
  ImagePlus,
  Pencil,
  Trash2,
  Eye,
  X,
  Star,
  CheckCircle2,
  Loader2,
  Camera,
  PlusCircle,
  Upload,
} from "lucide-react";
import {
  type GalleryContent,
  type GalleryItem,
  INITIAL_GALLERY_FORM,
  type GalleryItemWithImage,
  type GalleryPaginationFilters,
  galleryFilterConfig,
} from "../../UIModel/ui.gallery.model";
import GalleryServices from "../../services/gallery.services";
import { getImageURL, prepareImageFormData, validateImage } from "../../utility/image.utility";
import UtilityService from "../../services/ui.utility.services";
import GalleryPageView from "../../preview.pages/gallery.preview.page";
import type { PaginationRequest, PaginationResponse } from "../../utility/ServerPagination";
import ServerPagination from "../../utility/ServerPagination";

/* ----------------------------------------
   TYPES
---------------------------------------- */

/* ----------------------------------------
   CONSTANTS
---------------------------------------- */
const createEmptyDraft = (): GalleryItemWithImage => ({
  id: crypto.randomUUID(),
  title: "",
  description: "",
  category: "Wedding",
  imageURL: "",
  imageFile: null,
  previewURL: "",
  featured: false,
  published: true,
});

/* ----------------------------------------
   MANAGE GALLERY
---------------------------------------- */

function ManageGallery() {
  const galleryServices = useMemo(() => GalleryServices(), []);
  const utilityServices = useMemo(() => UtilityService(), []);
  const outletContext = useOutletContext<{ darkMode?: boolean }>();
  const darkMode = outletContext?.darkMode ?? false;

  /* ----------------------------------------
     STYLING
  ---------------------------------------- */
  const card = darkMode ? "border-white/10 bg-[#1C1C1C]" : "border-[#EAE8E1] bg-white";

  const cardBorder = darkMode ? "border-white/10" : "border-[#EAE8E1]";
  const heading = darkMode ? "text-white" : "text-[#22231F]";
  const muted = darkMode ? "text-gray-400" : "text-[#88877F]";
  const labelClass = "mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-200";
  const inputClass = `w-full rounded-xl border px-4 py-3 text-sm outline-none transition focus:border-amber-400 focus:ring-2 focus:ring-amber-400/10 ${
    darkMode
      ? "border-white/10 bg-[#252525] text-white placeholder:text-gray-500"
      : "border-gray-200 bg-[#FAFAF8] text-gray-900 placeholder:text-gray-400"
  }`;

  /* ----------------------------------------
     STATES
  ---------------------------------------- */
  const [gallery, setGallery] = useState<GalleryContent | null>(INITIAL_GALLERY_FORM);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<GalleryItemWithImage[]>([]);
  const [formError, setFormError] = useState("");
  const [previewItem, setPreviewItem] = useState<GalleryItem | null>(null);
  const [categories, setCategories] = useState<string[] | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  /* ----------------------------------------
     LOAD GALLERY CONTENT
  ---------------------------------------- */
  const getGalleryContent = useCallback(async () => {
    try {
      setLoading(true);
      const result = await galleryServices.getGalleryContent();
      setGallery({
        ...INITIAL_GALLERY_FORM,
        ...result,
        photoGallerys: result.photoGallerys ?? [],
        footer: {
          ...INITIAL_GALLERY_FORM.footer,
          ...result.footer,
        },
      });
      const utilityData = await utilityServices.GetUtilityData();
      setCategories(utilityData.Categories);
    } catch (error) {
      setFormError("Unable to load gallery content. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [galleryServices]);

  useEffect(() => {
    getGalleryContent();
  }, [getGalleryContent]);

  const fetchGalleryPage = useCallback(
    async ({
      page,
      pageSize,
      search,
      filters,
    }: PaginationRequest<GalleryPaginationFilters>): Promise<PaginationResponse<GalleryItem>> => {
      return await galleryServices.getGalleryPhotoPage({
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

  /* ----------------------------------------
     UPDATE DRAFT
  ---------------------------------------- */

  const updateDraft = (clientId: string, values: Partial<GalleryItemWithImage>) => {
    setDrafts((previous) =>
      previous.map((item) => (item.id === clientId ? { ...item, ...values } : item))
    );
  };

  /* ----------------------------------------
     ADD PHOTOGRAPH ENTRY
  ---------------------------------------- */

  const handleAddEntry = () => {
    setDrafts((previous) => [...previous, createEmptyDraft()]);
  };

  /* ----------------------------------------
     REMOVE PHOTOGRAPH ENTRY
  ---------------------------------------- */

  const handleRemoveEntry = (clientId: string) => {
    setDrafts((previous) => {
      const item = previous.find((entry) => entry.id === clientId);

      if (item?.previewURL.startsWith("blob:")) {
        URL.revokeObjectURL(item.previewURL);
      }

      return previous.filter((entry) => entry.id !== clientId);
    });
  };

  /* ----------------------------------------
     SELECT IMAGE
  ---------------------------------------- */

  const handleImageChange = (event: ChangeEvent<HTMLInputElement>, clientId: string) => {
    const file = event.target.files?.[0];
    if (!file) return;
    // Validate using the existing utility method
    const isValid = validateImage(file, {
      showMessage: (message) => {
        setMessage(message);
      },
    });

    if (!isValid) {
      event.target.value = "";
      return;
    }

    const previous = drafts.find((item) => item.id === clientId);

    // Revoke previous preview URL to avoid memory leaks
    if (previous?.previewURL.startsWith("blob:")) {
      URL.revokeObjectURL(previous.previewURL);
    }

    // Create preview only after successful validation
    const previewURL = URL.createObjectURL(file);
    updateDraft(clientId, {
      imageFile: file,
      previewURL,
    });

    setFormError("");
    event.target.value = "";
  };

  /* ----------------------------------------
     OPEN ADD FORM
  ---------------------------------------- */

  const handleAdd = () => {
    const emptyDraft = createEmptyDraft();
    setEditingId(null);
    setDrafts([emptyDraft]);
    setFormError("");
    setMessage("");
    setShowForm(true);
  };

  /* ----------------------------------------
     OPEN EDIT FORM
  ---------------------------------------- */

  const handleEdit = (item: GalleryItem) => {
    setEditingId(item.id);

    setDrafts([
      {
        id: item.id,
        title: item.title,
        description: item.description,
        category: item.category,
        imageURL: item.imageURL,
        imageFile: null,
        previewURL: getImageURL(item.imageURL),
        featured: item.featured,
        published: item.published,
        createdAt: item.createdAt,
      },
    ]);

    setFormError("");
    setShowForm(true);
  };

  /* ----------------------------------------
     CLOSE FORM
  ---------------------------------------- */

  const handleCloseForm = () => {
    drafts.forEach((item) => {
      if (item.previewURL.startsWith("blob:")) {
        URL.revokeObjectURL(item.previewURL);
      }
    });

    setShowForm(false);
    setEditingId(null);
    setDrafts([]);
    setFormError("");
  };
  /* ----------------------------------------
     PREPARE AND SAVE GALLERY
  ---------------------------------------- */

  const saveGallery = async (items: GalleryItem[], files: Record<string, File>) => {
    const content = {
      ...gallery,
      photoGallerys: items.map((item, index) => {
        const fieldName = `photoGalleryImage_${index}`;

        return {
          ...item,
          ...(files[fieldName] ? { imageField: fieldName } : {}),
        };
      }),
    };

    const formData = prepareImageFormData(content, files, {
      showMessage: (text, type) => {
        if (type === "error") {
          setFormError(text);
        } else {
          setMessage(text);
        }
      },
    });
    if (!formData) return false;

    await galleryServices.createUpdateGalleryContent(formData);

    await getGalleryContent();

    return true;
  };

  /* ----------------------------------------
     SAVE PHOTOGRAPHS
  ---------------------------------------- */

  const handleSubmit = async (event: ChangeEvent) => {
    event.preventDefault();

    setFormError("");
    setMessage("");

    if (!drafts.length) {
      setFormError("Please add at least one photograph.");
      return;
    }

    for (const item of drafts) {
      if (!item.title.trim()) {
        setFormError("Please enter a title for every photograph.");
        return;
      }

      if (!item.description.trim()) {
        setFormError("Please enter a description for every photograph.");
        return;
      }

      if (!item.imageFile && !item.imageURL) {
        setFormError(`Please select an image for "${item.title}".`);
        return;
      }
    }

    setSaving(true);

    try {
      let nextItems = [...(gallery?.photoGallerys ?? [])];

      const files: Record<string, File> = {};
      if (editingId !== null) {
        const draft = drafts[0];

        nextItems = nextItems.map((item) =>
          item.id === editingId
            ? {
                ...item,
                id: draft.id,
                title: draft.title.trim(),
                description: draft.description.trim(),
                category: draft.category,
                featured: draft.featured,
                published: draft.published,
                imageURL: draft.imageFile ? "" : draft.imageURL,
              }
            : item
        );
      } else {
        const newItems: GalleryItem[] = drafts.map((draft, index) => ({
          id: draft.id,
          title: draft.title.trim(),
          description: draft.description.trim(),
          category: draft.category,
          imageURL: "",
          featured: draft.featured,
          published: draft.published,
          createdAt: new Date().toISOString().slice(0, 10),
        }));
        nextItems = [...newItems, ...nextItems];
      }

      if (editingId !== null) {
        if (drafts[0].imageFile) {
          files[editingId] = drafts[0].imageFile;
        }
      } else {
        drafts.forEach((draft) => {
          if (draft.imageFile) {
            files[draft.id] = draft.imageFile;
          }
        });
      }

      const success = await saveGallery(nextItems, files);

      if (success) {
        setPreviewItem(null);
        handleCloseForm();
        setMessage(
          editingId !== null
            ? "Photograph updated successfully."
            : "Photographs saved successfully."
        );
      }
    } catch (error) {
      console.error(error);
      setFormError("Unable to save photographs. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  /* ----------------------------------------
     DELETE PHOTOGRAPH
  ---------------------------------------- */

  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this photograph?")) {
      return;
    }

    setSaving(true);

    try {
      const updatedItems = gallery?.photoGallerys.filter((item) => item.id !== id);
      if (!updatedItems) return;
      await saveGallery(updatedItems, {});

      if (previewItem?.id === id) {
        setPreviewItem(null);
      }

      setMessage("Photograph deleted successfully.");
    } catch (error) {
      console.error(error);
      setMessage("Unable to delete photograph.");
    } finally {
      setSaving(false);
    }
  };

  /* ----------------------------------------
     TOGGLE FEATURED / PUBLISHED
  ---------------------------------------- */

  const updateItemStatus = async (id: string, field: "featured" | "published") => {
    const updatedItems = gallery?.photoGallerys.map((item) =>
      item.id === id ? { ...item, [field]: !item[field] } : item
    );

    setSaving(true);

    try {
      await saveGallery(updatedItems ?? [], {});
    } catch (error) {
      console.error(error);
      setMessage("Unable to update photograph.");
    } finally {
      setSaving(false);
    }
  };

  /* ----------------------------------------
     STATISTICS
  ---------------------------------------- */

  const stats = [
    {
      label: "Total Photos",
      value: gallery?.photoGallerys.length,
      icon: Images,
    },
    {
      label: "Published",
      value: gallery?.photoGallerys.filter((item) => item.published).length,
      icon: CheckCircle2,
    },
    {
      label: "Featured",
      value: gallery?.photoGallerys.filter((item) => item.featured).length,
      icon: Star,
    },
    {
      label: "Drafts",
      value: gallery?.photoGallerys.filter((item) => !item.published).length,
      icon: Camera,
    },
  ];

  /* ----------------------------------------
     SAVE UPDATE HEADER AND FOOTER CONTENT
  ---------------------------------------- */
  const handleSaveGallery = async () => {
    try {
      setSaving(true);
      setMessage("");
      const payload = new FormData();

      // Add content JSON.
      payload.append("content", JSON.stringify(gallery));

      const result = await galleryServices.createUpdateGalleryContent(payload);

      setGallery(result);
      setMessage("Gallery content saved successfully!");
    } catch (error) {
      console.error("Gallery save error:", error);
      setMessage("Unable to save gallery content. Please try again.");
    } finally {
      setSaving(false);
    }
  };
  /* ----------------------------------------
     ADD/UPDATE GALLER HEADER AND FOOTER PART
  ---------------------------------------- */

  const addupdateGalleryContent = async (field: string, IsForHeader: boolean, value: string) => {
    if (IsForHeader) {
      setGallery((prev) => {
        if (!prev) return prev;
        return { ...prev, [field]: value };
      });
    } else {
      setGallery((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          footer: {
            ...prev.footer,
            [field]: value,
          },
        };
      });
    }
  };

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
  /* ----------------------------------------
     PAGE UI
  ---------------------------------------- */
  return (
    <div className="w-full min-w-0 space-y-7">
      {/* MESSAGE */}

      {message && (
        <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-500">
          {message}
          <button onClick={() => setMessage("")} className="float-right">
            <X size={16} />
          </button>
        </div>
      )}

      {/* PAGE HEADER */}

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-bold text-amber-500">
            <Camera size={15} />
            WEBSITE MANAGEMENT
          </div>

          <h1 className={`text-2xl font-extrabold sm:text-3xl ${heading}`}>Manage Gallery</h1>

          <p className={`mt-2 text-sm ${muted}`}>Add, edit and organize your studio photographs.</p>
        </div>

        <button
          type="button"
          onClick={handleAdd}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-400 px-5 py-3 text-sm font-bold text-black shadow-lg shadow-amber-500/10 transition hover:bg-amber-300"
        >
          <Plus size={19} />
          Add Photograph
        </button>
      </div>
      {/* GALLERY HEADER SETTINGS */}
      <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="mb-6">
          <h2 className="text-xl font-bold text-gray-900">Gallery Header</h2>
          <p className="mt-1 text-sm text-gray-500">
            Manage the heading and introduction displayed on the public gallery page.
          </p>
        </div>

        <div className="space-y-5">
          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">Small Heading</label>
            <input
              type="text"
              value={gallery?.title}
              onChange={(e) => addupdateGalleryContent("title", true, e.target.value)}
              placeholder="e.g. Our Portfolio"
              className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-100"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">Main Heading</label>
            <input
              type="text"
              value={gallery?.subTitle}
              onChange={(e) => addupdateGalleryContent("subTitle", true, e.target.value)}
              placeholder="e.g. Capturing Beautiful Moments"
              className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-100"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">Description</label>
            <textarea
              rows={4}
              value={gallery?.description}
              onChange={(e) => addupdateGalleryContent("description", true, e.target.value)}
              placeholder="Write a short introduction for your gallery..."
              className="w-full resize-y rounded-xl border border-gray-300 px-4 py-3 outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-100"
            />
          </div>
        </div>
      </section>

      {/* STATISTICS */}

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div key={stat.label} className={`rounded-2xl border p-5 ${card}`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-sm ${muted}`}>{stat.label}</p>

                  <h2 className={`mt-2 text-3xl font-extrabold ${heading}`}>{stat.value}</h2>
                </div>

                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-400/10 text-amber-500">
                  <Icon size={22} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* GALLERY GRID */}

      {(gallery?.photoGallerys?.length ?? 0 > 0) ? (
        <div>
          {/* SEARCH, FILTERS, AND PAGINATION */}

          <ServerPagination<GalleryItem, GalleryPaginationFilters>
            fetchPage={fetchGalleryPage}
            initialFilters={{
              category: "",
              status: "",
            }}
            filtersConfig={[
              {
                ...galleryFilterConfig[0],
                options: (categories ?? []).map((category) => ({
                  label: category,
                  value: category,
                })),
              },
              galleryFilterConfig[1],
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
            {({ items: paginatedGallery }) => (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
                {paginatedGallery.map((item) => (
                  <div
                    key={item.id}
                    className={`group overflow-hidden rounded-2xl border transition hover:-translate-y-1 hover:shadow-xl ${card}`}
                  >
                    <div className="relative aspect-[4/3] overflow-hidden bg-gray-100">
                      <img
                        src={getImageURL(item.imageURL)}
                        alt={item.title}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />

                      <div className="absolute left-3 top-3 flex gap-2">
                        {item.featured && (
                          <span className="rounded-lg bg-amber-400 px-3 py-1.5 text-[10px] font-bold text-black">
                            <Star size={11} className="mr-1 inline" />
                            Featured
                          </span>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => setPreviewItem(item)}
                        className="absolute bottom-3 right-3 rounded-xl bg-black/70 p-2 text-white opacity-0 transition group-hover:opacity-100"
                        title="Preview"
                      >
                        <Eye size={17} />
                      </button>
                    </div>

                    <div className="p-4">
                      <h3 className={`truncate text-sm font-bold ${heading}`}>{item.title}</h3>

                      <p className={`mt-2 line-clamp-2 text-xs leading-5 ${muted}`}>
                        {item.description}
                      </p>

                      <div className="mt-4 flex items-center justify-between">
                        <span
                          className={`rounded-full px-3 py-1 text-[10px] font-bold ${
                            item.published
                              ? "bg-emerald-500/10 text-emerald-500"
                              : "bg-gray-500/10 text-gray-500"
                          }`}
                        >
                          {item.published ? "Published" : "Draft"}
                        </span>

                        <span className={`text-[10px] ${muted}`}>{item.createdAt}</span>
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-gray-500/20 pt-3">
                        <div className="flex gap-1">
                          <button
                            type="button"
                            onClick={() => updateItemStatus(item.id, "featured")}
                            title="Toggle featured"
                            className={`rounded-lg p-2 ${item.featured ? "text-amber-500" : muted}`}
                          >
                            <Star size={16} fill={item.featured ? "currentColor" : "none"} />
                          </button>

                          <button
                            type="button"
                            onClick={() => updateItemStatus(item.id, "published")}
                            title="Toggle publication"
                            className={`rounded-lg p-2 ${muted} hover:text-emerald-500`}
                          >
                            <CheckCircle2 size={16} />
                          </button>
                        </div>

                        <div className="flex gap-1">
                          <button
                            type="button"
                            onClick={() => handleEdit(item)}
                            title="Edit"
                            className={`rounded-lg p-2 ${muted} hover:text-amber-500`}
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDelete(item.id)}
                            title="Delete"
                            className={`rounded-lg p-2 ${muted} hover:text-red-500`}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </ServerPagination>
        </div>
      ) : (
        <div className={`rounded-2xl border p-12 text-center ${card}`}>
          <Images size={36} className="mx-auto text-amber-500" />

          <h3 className={`mt-4 text-lg font-bold ${heading}`}>No photographs found</h3>

          <p className={`mt-2 text-sm ${muted}`}>Add photographs to start building your gallery.</p>

          <button
            onClick={handleAdd}
            className="mt-5 rounded-xl bg-amber-400 px-5 py-3 text-sm font-bold text-black"
          >
            Add Photograph
          </button>
        </div>
      )}

      {/* --------------------------------
          ADD / EDIT MODAL
      -------------------------------- */}

      {showForm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/70 p-3 backdrop-blur-sm sm:p-6">
          <div
            className={`my-auto max-h-[95vh] w-full max-w-4xl overflow-y-auto rounded-2xl border p-5 shadow-2xl sm:p-7 ${card}`}
          >
            {/* MODAL HEADER */}

            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className={`text-xl font-extrabold ${heading}`}>
                  {editingId !== null ? "Edit Photograph" : "Add Photographs"}
                </h2>

                <p className={`mt-1 text-xs ${muted}`}>
                  Add photograph details and upload images individually.
                </p>
              </div>

              <button
                onClick={handleCloseForm}
                className={`rounded-xl p-2 ${muted} hover:bg-gray-500/10`}
              >
                <X size={21} />
              </button>
            </div>

            {/* FORM */}

            <form onSubmit={handleSubmit} className="space-y-6">
              {drafts.map((draft, index) => (
                <div
                  key={draft.id}
                  className={`rounded-2xl border p-4 sm:p-5 ${
                    darkMode ? "border-white/10 bg-[#252525]" : "border-gray-200 bg-[#FAFAF8]"
                  }`}
                >
                  {/* ENTRY HEADER */}

                  <div className="mb-5 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-400/15 text-amber-500">
                        <Images size={18} />
                      </div>

                      <div>
                        <h3 className={`text-sm font-bold ${heading}`}>Photograph {index + 1}</h3>

                        <p className={`text-[11px] ${muted}`}>Individual photograph details</p>
                      </div>
                    </div>

                    {drafts.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveEntry(draft.id)}
                        className="rounded-lg p-2 text-red-500 hover:bg-red-500/10"
                        title="Remove photograph"
                      >
                        <Trash2 size={17} />
                      </button>
                    )}
                  </div>

                  {/* IMAGE UPLOAD */}

                  <div className="mb-5">
                    <label className={`mb-2 block text-xs font-bold ${heading}`}>
                      Photograph Image *
                    </label>

                    <label className="group flex cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-amber-400/40 bg-amber-400/[0.03] transition hover:border-amber-400">
                      {draft.previewURL ? (
                        <div className="relative h-52 w-full">
                          <img
                            src={draft.previewURL}
                            alt="Photograph preview"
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

                          <span className={`mt-2 text-xs ${muted}`}>
                            JPG, PNG, WEBP or GIF (Maximum 5 MB)
                          </span>
                        </div>
                      )}

                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                        onChange={(event) => handleImageChange(event, draft.id)}
                        className="hidden"
                      />
                    </label>
                  </div>

                  {/* TITLE */}

                  <div className="mb-4">
                    <label className={`mb-2 block text-xs font-bold ${heading}`}>
                      Photograph Title *
                    </label>

                    <input
                      value={draft.title}
                      onChange={(event) =>
                        updateDraft(draft.id, {
                          title: event.target.value,
                        })
                      }
                      placeholder="Enter photograph title"
                      className={inputClass}
                    />
                  </div>

                  {/* DESCRIPTION */}

                  <div className="mb-4">
                    <label className={`mb-2 block text-xs font-bold ${heading}`}>
                      Description *
                    </label>

                    <textarea
                      rows={3}
                      value={draft.description}
                      onChange={(event) =>
                        updateDraft(draft.id, {
                          description: event.target.value,
                        })
                      }
                      placeholder="Write photograph description..."
                      className={`${inputClass} resize-none`}
                    />
                  </div>

                  {/* CATEGORY */}

                  <div className="mb-4">
                    <label className={`mb-2 block text-xs font-bold ${heading}`}>Category</label>

                    <select
                      value={draft.category}
                      onChange={(event) =>
                        updateDraft(draft.id, {
                          category: event.target.value as string,
                        })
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

                  {/* FEATURED AND PUBLISHED */}

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <label
                      className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 ${
                        darkMode ? "border-white/10" : "border-gray-200"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={draft.featured}
                        onChange={(event) =>
                          updateDraft(draft.id, {
                            featured: event.target.checked,
                          })
                        }
                        className="h-4 w-4 accent-amber-400"
                      />

                      <div>
                        <p className={`text-sm font-bold ${heading}`}>Featured Photograph</p>

                        <p className={`text-[10px] ${muted}`}>Highlight this photograph</p>
                      </div>
                    </label>

                    <label
                      className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 ${
                        darkMode ? "border-white/10" : "border-gray-200"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={draft.published}
                        onChange={(event) =>
                          updateDraft(draft.id, {
                            published: event.target.checked,
                          })
                        }
                        className="h-4 w-4 accent-amber-400"
                      />

                      <div>
                        <p className={`text-sm font-bold ${heading}`}>Publish Photograph</p>

                        <p className={`text-[10px] ${muted}`}>Show on public website</p>
                      </div>
                    </label>
                  </div>
                </div>
              ))}

              {/* ADD ANOTHER PHOTOGRAPH */}

              {editingId === null && (
                <button
                  type="button"
                  onClick={handleAddEntry}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-amber-400/40 px-4 py-4 text-sm font-bold text-amber-500 transition hover:border-amber-400 hover:bg-amber-400/5"
                >
                  <PlusCircle size={19} />
                  Add Another Photograph
                </button>
              )}

              {/* ERROR */}

              {formError && (
                <div className="rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-500">
                  {formError}
                </div>
              )}

              {/* FORM ACTIONS */}

              <div className="flex flex-col-reverse gap-3 border-t border-gray-500/20 pt-5 sm:flex-row sm:justify-between">
                <button
                  type="button"
                  onClick={handleCloseForm}
                  disabled={saving}
                  className={`rounded-xl border px-5 py-3 text-sm font-bold ${heading} disabled:opacity-50`}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center justify-center gap-2 rounded-xl bg-amber-400 px-7 py-3 text-sm font-bold text-black transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? (
                    <>
                      <Loader2 size={17} className="animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Upload size={17} />
                      {editingId !== null
                        ? "Update Photograph"
                        : `Save ${drafts.length} Photograph(s)`}
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --------------------------------
          PREVIEW MODAL
      -------------------------------- */}

      {previewItem && (
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center bg-black/90 p-4"
          onClick={() => setPreviewItem(null)}
        >
          <div
            className="relative w-full max-w-4xl overflow-hidden rounded-2xl bg-[#191919]"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              onClick={() => setPreviewItem(null)}
              className="absolute right-4 top-4 z-10 rounded-xl bg-black/60 p-2 text-white"
            >
              <X size={21} />
            </button>

            <img
              src={getImageURL(previewItem.imageURL)}
              alt={previewItem.title}
              className="max-h-[70vh] w-full object-contain"
            />

            <div className="p-5 text-white">
              <h2 className="text-xl font-bold">{previewItem.title}</h2>

              <p className="mt-2 text-sm text-gray-400">{previewItem.category}</p>

              <p className="mt-3 text-sm leading-6 text-gray-300">{previewItem.description}</p>
            </div>
          </div>
        </div>
      )}

      {/* GALLERY FOOTER SETTINGS */}
      <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="mb-6">
          <h2 className="text-xl font-bold text-gray-900">Gallery Footer / Call to Action</h2>
          <p className="mt-1 text-sm text-gray-500">
            Customize the call-to-action section displayed at the bottom of the public gallery page.
          </p>
        </div>

        <div className="space-y-5">
          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">Small Heading</label>
            <input
              type="text"
              value={gallery?.footer.title}
              onChange={(e) => addupdateGalleryContent("title", false, e.target.value)}
              placeholder="e.g. Let's Work Together"
              className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-100"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">Main Heading</label>
            <input
              type="text"
              value={gallery?.footer.subTitle}
              onChange={(e) => addupdateGalleryContent("subTitle", false, e.target.value)}
              placeholder="e.g. Ready to Create Something Beautiful?"
              className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-100"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">Description</label>
            <textarea
              rows={4}
              value={gallery?.footer.descrption}
              onChange={(e) => addupdateGalleryContent("descrption", false, e.target.value)}
              placeholder="Write your call-to-action description..."
              className="w-full resize-y rounded-xl border border-gray-300 px-4 py-3 outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-100"
            />
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">Button Text</label>
              <input
                type="text"
                value={gallery?.footer.buttonText}
                onChange={(e) => addupdateGalleryContent("buttonText", false, e.target.value)}
                placeholder="e.g. Contact Us"
                className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-100"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">Button Link</label>
              <input
                type="text"
                value={gallery?.footer.buttonLink}
                onChange={(e) => addupdateGalleryContent("buttonLink", false, e.target.value)}
                placeholder="e.g. /contact"
                className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-100"
              />
            </div>
          </div>
        </div>
      </section>
      {/* SAVE GALLERY */}
      <div className="sticky bottom-4 z-30 mt-8 flex flex-col gap-4 rounded-2xl border border-gray-200 bg-white/95 p-5 shadow-xl backdrop-blur sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="font-bold text-gray-900">Save Gallery Changes</h3>

          <p className="text-sm text-gray-500">Save your gallery header, and footer together.</p>
        </div>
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
          onClick={handleSaveGallery}
          disabled={saving}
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
                <h2 className="font-bold">Gallery Page Preview</h2>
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

            <GalleryPageView content={gallery ?? INITIAL_GALLERY_FORM} preview={showPreview} />
          </div>
        </div>
      )}
    </div>
  );
}

export default ManageGallery;
