import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Image,
  Lightbulb,
  Plus,
  RotateCcw,
  Save,
  Target,
  Trash2,
  Upload,
} from "lucide-react";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { ChangeEvent } from "react";

import type { AboutPageContent } from "../../UIModel/ui.about.model";

import ManageAboutServices, { TABS } from "../../services/about.services";
import {
  getImageURL,
  handleImageSelection,
  prepareImageFormData,
} from "../../utility/image.utility";
import type { UICommon } from "../../UIModel/ui.common.model";
import AboutPageView from "../../preview.pages/about.preview.page";

// Additional UI fields
type AboutFormData = AboutPageContent & {
  mission: string;
  vision: string;
  updatedAt?: string;
};

const DEFAULT_CONTENT: AboutPageContent = { stats: [], values: [] };
function ManageAbout() {
  const aboutService = useMemo(() => ManageAboutServices(), []);

  // States
  const [about, setAbout] = useState<AboutPageContent>(DEFAULT_CONTENT);
  const [activeTab, setActiveTab] = useState("general");
  const [showPreview, setShowPreview] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error">("success");
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  // Notification helper
  const showMessage = (text: string, type: "success" | "error" = "success") => {
    setMessage(text);
    setMessageType(type);
  };

  // ==========================================
  // GET ABOUT CONTENT FROM SERVICE
  // ==========================================

  const loadAboutContent = useCallback(async () => {
    setLoading(true);

    try {
      const result = await aboutService.getAboutContent();

      if (result) {
        setAbout({
          ...DEFAULT_CONTENT,
          ...result,
          stats: result.stats ?? [],
          values: result.values ?? [],
        });
      }
    } catch (error) {
      console.error("Unable to load About content:", error);

      // Keep default content if no backend record exists.
      setAbout(DEFAULT_CONTENT);
    } finally {
      setLoading(false);
    }
  }, [aboutService]);

  useEffect(() => {
    loadAboutContent();
  }, [loadAboutContent]);

  useEffect(() => {
    if (!selectedImage) {
      setImagePreview(null);
      return;
    }
    const previewURL = URL.createObjectURL(selectedImage);
    setImagePreview(previewURL);

    return () => {
      URL.revokeObjectURL(previewURL);
    };
  }, [selectedImage]);

  const displayImageURL = imagePreview || getImageURL(about.imageURL);

  // ==========================================
  // UPDATE GENERAL FIELD
  // ==========================================

  const updateField = <K extends keyof AboutFormData>(field: K, value: AboutFormData[K]) => {
    setAbout((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  // ==========================================
  // IMAGE UPLOAD
  // ==========================================

  const handleImageUpload = (event: ChangeEvent<HTMLInputElement>) => {
    handleImageSelection(event, setSelectedImage, showMessage);
  };

  // ==========================================
  // CREATE / UPDATE ABOUT CONTENT
  // ==========================================

  const handleSave = async () => {
    try {
      setSaving(true);
      const formData = prepareImageFormData(about, selectedImage, { showMessage });
      if (!formData) return;

      if (!about.id) {
        await aboutService.createAboutContent(formData);
        showMessage("About contant saved successfully.");
      } else {
        await aboutService.updateAboutContent(formData);
        showMessage("About contant updated successfully.");
      }
    } catch (error) {
      console.error("Failed to save About content:", error);
    }
    setSaving(false);
  };

  // ==========================================
  // RESET TO DEFAULT CONTENT
  // ==========================================

  const handleReset = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to restore the default About page content? This will overwrite the current content."
    );

    if (!confirmed) return;

    // Preserve the current ID so the existing record is updated.
    const resetData: AboutPageContent = {
      ...DEFAULT_CONTENT,
      id: about.id,
    };

    setAbout(resetData);
    setSelectedImage(null);
  };

  // ==========================================
  // STATISTICS CRUD
  // ==========================================

  const updateStat = (id: UICommon["id"], field: keyof UICommon, value: string) => {
    setAbout((previous) => ({
      ...previous,
      stats: previous.stats.map((stat) => (stat.id === id ? { ...stat, [field]: value } : stat)),
    }));
  };

  const addStat = () => {
    setAbout((previous) => ({
      ...previous,
      stats: [
        ...previous.stats,
        {
          id: crypto.randomUUID(),
          title: "",
          description: "",
        },
      ],
    }));
  };

  const removeStat = (id: UICommon["id"]) => {
    setAbout((previous) => ({
      ...previous,
      stats: previous.stats.filter((stat) => stat.id !== id),
    }));
  };

  // ==========================================
  // VALUES CRUD
  // ==========================================

  const updateValue = (id: UICommon["id"], field: keyof UICommon, value: string) => {
    setAbout((previous) => ({
      ...previous,
      values: previous.values.map((item) => (item.id === id ? { ...item, [field]: value } : item)),
    }));
  };

  const addValue = () => {
    setAbout((previous) => ({
      ...previous,
      values: [
        ...previous.values,
        {
          id: crypto.randomUUID(),
          title: "",
          description: "",
        },
      ],
    }));
  };

  const removeValue = (id: UICommon["id"]) => {
    setAbout((previous) => ({
      ...previous,
      values: previous.values.filter((item) => item.id !== id),
    }));
  };

  // ==========================================
  // CSS CLASSES
  // ==========================================

  const inputClass =
    "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 dark:border-white/10 dark:bg-[#242424] dark:text-white";

  const labelClass = "mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-200";

  const cardClass =
    "rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6 dark:border-white/10 dark:bg-[#1C1C1C]";

  // ==========================================
  // REUSABLE INPUTS
  // ==========================================

  const renderInput = (label: string, field: keyof AboutFormData, placeholder: string) => (
    <div>
      <label className={labelClass}>{label}</label>

      <input
        type="text"
        value={String(about[field] ?? "")}
        onChange={(e) => updateField(field, e.target.value as never)}
        placeholder={placeholder}
        className={inputClass}
      />
    </div>
  );

  const renderTextarea = (
    label: string,
    field: keyof AboutFormData,
    placeholder: string,
    rows = 5
  ) => (
    <div>
      <label className={labelClass}>{label}</label>

      <textarea
        rows={rows}
        value={String(about[field] ?? "")}
        onChange={(e) => updateField(field, e.target.value as never)}
        placeholder={placeholder}
        className={`${inputClass} resize-y`}
      />
    </div>
  );

  // ==========================================
  // LOADING SCREEN
  // ==========================================

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-amber-400 border-t-transparent" />

          <p className="text-sm font-semibold text-gray-500">Loading About content...</p>
        </div>
      </div>
    );
  }

  // ==========================================
  // MAIN UI
  // ==========================================

  return (
    <div className="min-h-screen w-full bg-[#F6F5F1] px-4 py-6 text-gray-900 sm:px-6 lg:px-8 dark:bg-[#111111] dark:text-white">
      <div className="mx-auto w-full max-w-[1500px] space-y-6">
        {/* PAGE HEADER */}

        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
              <span>Admin</span>
              <span>/</span>
              <span>Website Management</span>
              <span>/</span>
              <span className="text-amber-500">About Page</span>
            </div>

            <h1 className="text-2xl font-bold sm:text-3xl">Manage About Page</h1>

            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              Manage your studio story, mission, vision, and company details.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => setShowPreview(!showPreview)}
              className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold transition hover:bg-gray-50 dark:border-white/10 dark:bg-[#1C1C1C]"
            >
              {showPreview ? <EyeOff size={17} /> : <Eye size={17} />}
              {showPreview ? "Hide Preview" : "Show Preview"}
            </button>

            <button
              onClick={handleReset}
              disabled={saving}
              className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold transition hover:bg-gray-50 disabled:opacity-50 dark:border-white/10 dark:bg-[#1C1C1C]"
            >
              <RotateCcw size={17} />
              Reset
            </button>

            <button
              onClick={() => handleSave()}
              disabled={saving}
              className="flex items-center gap-2 rounded-xl bg-amber-400 px-5 py-3 text-sm font-bold text-black transition hover:bg-amber-300 disabled:opacity-60"
            >
              <Save size={17} />
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </div>

        {/* NOTIFICATION */}

        {message && (
          <div
            role="status"
            className={`flex items-center gap-3 rounded-xl border p-4 text-sm ${
              messageType === "success"
                ? "border-green-200 bg-green-50 text-green-700 dark:border-green-500/20 dark:bg-green-500/10 dark:text-green-400"
                : "border-red-200 bg-red-50 text-red-700 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-400"
            }`}
          >
            {messageType === "success" ? <CheckCircle2 size={19} /> : <AlertCircle size={19} />}

            {message}

            <button onClick={() => setMessage("")} className="ml-auto text-current">
              ×
            </button>
          </div>
        )}

        {/* EDITOR AND PREVIEW */}

        <div
          className={`grid items-start gap-6 ${
            showPreview ? "xl:grid-cols-[minmax(0,1.25fr)_minmax(340px,0.75fr)]" : "grid-cols-1"
          }`}
        >
          {/* EDITOR */}

          <section className="min-w-0 space-y-5">
            {/* TABS */}

            <div className="overflow-x-auto rounded-2xl border border-gray-200 bg-white p-2 dark:border-white/10 dark:bg-[#1C1C1C]">
              <div className="flex min-w-max gap-2">
                {TABS.map((tab) => {
                  const selected = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id ?? "")}
                      className={`flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                        selected
                          ? "bg-amber-400 text-black"
                          : "text-gray-500 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-white/5 dark:hover:text-white"
                      }`}
                    >
                      <tab.icon size={17} />
                      {tab.title}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* GENERAL */}

            {activeTab === "general" && (
              <div className={`${cardClass} space-y-5`}>
                <div>
                  <h2 className="text-lg font-bold">General Information</h2>

                  <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                    Manage the main heading and hero section.
                  </p>
                </div>

                {renderInput("Hero Heading", "title", "Enter your About page heading")}

                {renderTextarea("Hero Subtitle", "subTitle", "Write a short introduction...", 3)}
                {renderInput("Button Text", "buttonText", "Write a button text...")}
                {renderInput("Button Link", "buttonLink", "Write a button link...")}
                {renderInput(
                  "Years Of Experiance",
                  "yearsOfExperiance",
                  "Write a total number of experiance..."
                )}

                {/* IMAGE UPLOAD */}

                <div>
                  <label className={labelClass}>Hero Image</label>

                  <div className="rounded-2xl border-2 border-dashed border-gray-300 p-5 transition hover:border-amber-400 dark:border-white/20">
                    <div className="flex flex-col items-center justify-center text-center">
                      <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-400/15 text-amber-500">
                        <Upload size={25} />
                      </div>

                      <h3 className="text-sm font-bold">Upload About Hero Image</h3>

                      <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                        JPG, PNG, WEBP and other image formats.
                      </p>

                      <label
                        htmlFor="about-hero-upload"
                        className="mt-4 flex cursor-pointer items-center gap-2 rounded-xl bg-amber-400 px-5 py-3 text-sm font-bold text-black hover:bg-amber-300"
                      >
                        <Upload size={17} />
                        Choose Image
                      </label>

                      <input
                        id="about-hero-upload"
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="hidden"
                      />

                      <p className="mt-2 text-xs text-gray-400">Maximum file size: 1.5 MB</p>
                    </div>
                  </div>
                </div>

                {/* IMAGE PREVIEW */}

                <div>
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <label className={labelClass}>Hero Image Preview</label>

                    {displayImageURL && (
                      <button
                        type="button"
                        onClick={() => updateField("imageURL", "")}
                        className="text-xs font-semibold text-red-500"
                      >
                        Remove Image
                      </button>
                    )}
                  </div>

                  <div className="relative h-56 overflow-hidden rounded-xl bg-gray-100 dark:bg-[#242424]">
                    {displayImageURL ? (
                      <img
                        src={displayImageURL}
                        alt="About hero preview"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full flex-col items-center justify-center text-gray-400">
                        <Image size={35} className="mb-2" />
                        <p className="text-sm">No image selected</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* STORY */}

            {activeTab === "story" && (
              <div className={`${cardClass} space-y-5`}>
                <div>
                  <h2 className="text-lg font-bold">Our Studio Story</h2>

                  <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                    Tell visitors how your photography studio started.
                  </p>
                </div>

                {renderInput("Section Heading", "storyTitle", "Our Story")}

                {renderTextarea(
                  "Story Description",
                  "storyDescription",
                  "Describe your studio...",
                  6
                )}
              </div>
            )}

            {/* MISSION AND VISION */}

            {activeTab === "mission" && (
              <div className={`${cardClass} space-y-6`}>
                <div>
                  <h2 className="text-lg font-bold">Mission & Vision</h2>

                  <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                    Define what your studio stands for.
                  </p>
                </div>

                <div className="rounded-xl border border-amber-400/20 bg-amber-400/5 p-4">
                  <div className="mb-3 flex items-center gap-2 text-amber-500">
                    <Target size={20} />
                    <h3 className="font-bold">Our Mission</h3>
                  </div>

                  {renderTextarea(
                    "Mission Statement",
                    "mission",
                    "Write your studio mission...",
                    5
                  )}
                </div>

                <div className="rounded-xl border border-blue-400/20 bg-blue-400/5 p-4">
                  <div className="mb-3 flex items-center gap-2 text-blue-500">
                    <Lightbulb size={20} />
                    <h3 className="font-bold">Our Vision</h3>
                  </div>

                  {renderTextarea("Vision Statement", "vision", "Write your studio vision...", 5)}
                </div>
              </div>
            )}

            {/* STATISTICS */}

            {activeTab === "stats" && (
              <div className={`${cardClass} space-y-5`}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold">Studio Statistics</h2>

                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                      Highlight your studio achievements.
                    </p>
                  </div>

                  <button
                    onClick={addStat}
                    className="flex items-center gap-2 rounded-lg bg-amber-400 px-4 py-2.5 text-sm font-bold text-black hover:bg-amber-300"
                  >
                    <Plus size={17} />
                    Add Statistic
                  </button>
                </div>

                <div className="space-y-4">
                  {about.stats.map((stat) => (
                    <div
                      key={stat.id}
                      className="grid gap-3 rounded-xl border border-gray-200 p-4 sm:grid-cols-[1fr_1fr_auto] dark:border-white/10"
                    >
                      <div>
                        <label className={labelClass}>Value</label>

                        <input
                          value={stat.description ?? ""}
                          onChange={(e) => updateStat(stat.id, "description", e.target.value)}
                          className={inputClass}
                          placeholder="500+"
                        />
                      </div>

                      <div>
                        <label className={labelClass}>Label</label>

                        <input
                          value={stat.title ?? ""}
                          onChange={(e) => updateStat(stat.id, "title", e.target.value)}
                          className={inputClass}
                          placeholder="Happy Clients"
                        />
                      </div>

                      <button
                        onClick={() => removeStat(stat.id)}
                        aria-label="Remove statistic"
                        className="self-end rounded-lg p-3 text-red-500 transition hover:bg-red-50 dark:hover:bg-red-500/10"
                      >
                        <Trash2 size={19} />
                      </button>
                    </div>
                  ))}

                  {about.stats.length === 0 && (
                    <p className="py-8 text-center text-sm text-gray-400">
                      No statistics added yet.
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* VALUES */}

            {activeTab === "values" && (
              <div className={`${cardClass} space-y-5`}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold">Our Core Values</h2>

                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                      Manage the principles behind your studio.
                    </p>
                  </div>

                  <button
                    onClick={addValue}
                    className="flex items-center gap-2 rounded-lg bg-amber-400 px-4 py-2.5 text-sm font-bold text-black hover:bg-amber-300"
                  >
                    <Plus size={17} />
                    Add Value
                  </button>
                </div>

                <div className="space-y-4">
                  {about.values.map((item) => (
                    <div
                      key={item.id}
                      className="space-y-3 rounded-xl border border-gray-200 p-4 dark:border-white/10"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-sm font-bold text-amber-500">Core Value</span>

                        <button
                          onClick={() => removeValue(item.id)}
                          aria-label="Remove value"
                          className="rounded-lg p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>

                      <input
                        value={item.title ?? ""}
                        onChange={(e) => updateValue(item.id, "title", e.target.value)}
                        className={inputClass}
                        placeholder="Value title"
                      />

                      <textarea
                        rows={3}
                        value={item.description ?? ""}
                        onChange={(e) => updateValue(item.id, "description", e.target.value)}
                        className={inputClass}
                        placeholder="Describe this value..."
                      />
                    </div>
                  ))}

                  {about.values.length === 0 && (
                    <p className="py-8 text-center text-sm text-gray-400">
                      No core values added yet.
                    </p>
                  )}
                </div>
              </div>
            )}
          </section>

          {/* LIVE PREVIEW */}

          {showPreview && (
            <div
              className="fixed inset-0 z-[100] flex items-start justify-center bg-black/80 p-3 backdrop-blur-sm sm:p-6"
              onMouseDown={(event) => {
                if (event.target === event.currentTarget) {
                  setShowPreview(false);
                }
              }}
            >
              <div className="relative max-h-[95vh] w-full max-w-7xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
                {/* PREVIEW HEADER */}
                <div className="sticky top-0 z-[110] flex items-center justify-between border-b border-gray-200 bg-white px-5 py-4">
                  <div>
                    <h2 className="font-bold text-gray-900">About Page Preview</h2>

                    <p className="text-xs text-gray-500">Preview of your current unsaved content</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowPreview(false)}
                    className="rounded-lg bg-gray-100 px-4 py-2 text-sm font-semibold text-gray-700 transition hover:bg-gray-200"
                  >
                    Close Preview
                  </button>
                </div>

                {/* SAME PUBLIC ABOUT PAGE */}
                <AboutPageView about={about} preview={showPreview} />
              </div>
            </div>
          )}
        </div>

        {/* FOOTER */}

        <div className="flex flex-col justify-between gap-2 border-t border-gray-200 pt-5 text-xs text-gray-400 sm:flex-row dark:border-white/10">
          <p>LensStudio Admin · About Page Management</p>

          <p>
            {about.updatedAt
              ? `Last saved: ${new Date(about.updatedAt).toLocaleString()}`
              : "No saved changes yet"}
          </p>
        </div>
      </div>
    </div>
  );
}

export default ManageAbout;
