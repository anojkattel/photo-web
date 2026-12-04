import { useCallback, useEffect, useMemo, useState, type ChangeEvent } from "react";
import { useOutletContext } from "react-router-dom";
import { FileText, Save, RotateCcw, Eye, Plus, CheckCircle2, Trash2 } from "lucide-react";
import type { HomeContent } from "../../UIModel/ui.home.model";
import HomeService, { TABS } from "../../services/home.service";
import type { UICommon } from "../../UIModel/ui.common.model";
import { handleImageSelection, prepareImageFormData } from "../../utility/image.utility";
import { renderImageUpload } from "./image.upload.preview";
import HomePageView from "../../preview.pages/home.preview.page";

/* ----------------------------------------
   TYPES
---------------------------------------- */

type SectionHeadingProps = {
  title: string;
  description: string;
  headingClass: string;
  mutedClass: string;
};

type HomeImageField =
  | "headerImage"
  | "introductionImage"
  | "servicesImage"
  | "galleryImage"
  | "callToActionImage";

type HomeImageSelections = Record<HomeImageField, File | null>;
type HomeImagePreviews = Partial<Record<HomeImageField, string>>;

/* ----------------------------------------
   CONSTANTS
---------------------------------------- */
const INITIAL_SELECTED_IMAGES: HomeImageSelections = {
  headerImage: null,
  introductionImage: null,
  servicesImage: null,
  galleryImage: null,
  callToActionImage: null,
};

const DEFAULT_HOME_CONTENT: HomeContent = {};

type HomeTab =
  | "header"
  | "introduction"
  | "statistics"
  | "services"
  | "gallery"
  | "whyChooseUs"
  | "callToAction";
/* ----------------------------------------
   SECTION HEADING
---------------------------------------- */
const SectionHeading = ({ title, description, headingClass, mutedClass }: SectionHeadingProps) => (
  <div className="mb-6">
    <h2 className={`text-xl font-bold ${headingClass}`}>{title}</h2>
    <p className={`mt-1 text-sm ${mutedClass}`}>{description}</p>
  </div>
);

/* ----------------------------------------
   MANAGE HOME
---------------------------------------- */
function ManageHome() {
  const homeService = useMemo(() => HomeService(), []);
  const outletContext = useOutletContext<{ darkMode?: boolean }>();
  const darkMode = outletContext?.darkMode ?? false;

  /* ----------------------------------------
     STYLING
  ---------------------------------------- */

  const cardClass = darkMode ? "border-white/10 bg-[#1C1C1C]" : "border-[#EAE8E1] bg-white";
  const headingClass = darkMode ? "text-white" : "text-[#222222]";
  const mutedClass = darkMode ? "text-gray-400" : "text-gray-500";
  const labelClass = "mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-200";
  const inputClass = darkMode
    ? "border-white/10 bg-[#252525] text-white placeholder:text-gray-500 focus:border-amber-400"
    : "border-gray-200 bg-white text-gray-800 placeholder:text-gray-400 focus:border-amber-500";

  /* ----------------------------------------
     STATES
  ---------------------------------------- */

  const [activeTab, setActiveTab] = useState("header");
  const [home, setHome] = useState<HomeContent>(DEFAULT_HOME_CONTENT);
  const [showPreview, setShowPreview] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");
  const [isDirty, setIsDirty] = useState(false);

  const [selectedImages, setSelectedImages] = useState<HomeImageSelections>({
    ...INITIAL_SELECTED_IMAGES,
  });
  const [imagePreviews, setImagePreviews] = useState<HomeImagePreviews>({});

  /* ----------------------------------------
     LOAD HOME CONTENT
  ---------------------------------------- */

  const loadHomeContent = useCallback(async () => {
    try {
      const result = await homeService.getHomeContent();
      if (result) {
        setHome({ ...DEFAULT_HOME_CONTENT, ...result });
      }
    } catch (error) {
      console.log("Unable to load Home content:", error);
      setHome(DEFAULT_HOME_CONTENT);
    }
  }, [homeService]);

  useEffect(() => {
    loadHomeContent();
  }, [loadHomeContent]);

  /* ----------------------------------------
     IMAGE PREVIEW MANAGEMENT
  ---------------------------------------- */

  useEffect(() => {
    const previews: HomeImagePreviews = {};
    Object.entries(selectedImages).forEach(([field, file]) => {
      if (file) {
        previews[field as HomeImageField] = URL.createObjectURL(file);
      }
    });

    setImagePreviews(previews);
    return () => Object.values(previews).forEach((url) => url && URL.revokeObjectURL(url));
  }, [selectedImages]);

  /* ----------------------------------------
     IMAGE MESSAGE HANDLER
  ---------------------------------------- */
  const showImageMessage = (message: string) => {
    setSaveMessage(message);
  };

  /* ----------------------------------------
     IMAGE UPLOAD HANDLER
  ---------------------------------------- */

  const handleImageUpload = (event: ChangeEvent<HTMLInputElement>, field: HomeImageField) => {
    handleImageSelection(
      event,
      (file) => {
        setSelectedImages((previous) => ({
          ...previous,
          [field]: file,
        }));

        if (file) {
          setIsDirty(true);
          setSaveMessage("");
        }
      },
      showImageMessage
    );
  };

  /* ----------------------------------------
     IMAGE REMOVE HANDLER
  ---------------------------------------- */

  const handleRemoveImage = (field: HomeImageField) => {
    const sectionMap: Record<HomeImageField, Exclude<HomeTab, "statistics">> = {
      headerImage: "header",
      introductionImage: "introduction",
      servicesImage: "services",
      galleryImage: "gallery",
      callToActionImage: "callToAction",
    };

    const section = sectionMap[field];

    setSelectedImages((previous) => ({
      ...previous,
      [field]: null,
    }));

    // Clear the existing backend image path from the local form state.
    setHome(
      (previous) =>
        ({
          ...previous,
          [section]: {
            ...previous[section],
            imageURL: "",
          },
        }) as HomeContent
    );

    setIsDirty(true);
    setSaveMessage("");
  };

  /* ----------------------------------------
     UPDATE SECTION
  ---------------------------------------- */
  const updateSection = (
    section: "header" | "introduction" | "services" | "gallery" | "whyChooseUs" | "callToAction",
    field: string,
    value: string
  ) => {
    setHome(
      (previous) =>
        ({
          ...previous,
          [section]: {
            ...previous[section],
            [field]: value,
          },
        }) as HomeContent
    );

    setIsDirty(true);
    setSaveMessage("");
  };

  /* ----------------------------------------
     UPDATE STATISTIC
  ---------------------------------------- */

  const updateStatistic = (id: UICommon["id"], field: keyof UICommon, value: string) => {
    setHome((previous) => ({
      ...previous,
      statistics: previous.statistics?.map((item) =>
        item.id === id ? { ...item, [field]: value } : item
      ),
    }));

    setIsDirty(true);
    setSaveMessage("");
  };

  /* ----------------------------------------
     ADD STATISTIC
  ---------------------------------------- */

  const addStatistic = () => {
    setHome((previous) => ({
      ...previous,
      statistics: [
        ...(previous.statistics ?? []),
        {
          id: Date.now(),
          description: "100+",
          title: "New Statistic",
        },
      ],
    }));

    setIsDirty(true);
    setSaveMessage("");
  };

  /* ----------------------------------------
     REMOVE STATISTIC
  ---------------------------------------- */

  const removeStatistic = (id: UICommon["id"]) => {
    setHome((previous) => ({
      ...previous,
      statistics: previous.statistics?.filter((item) => item.id !== id),
    }));

    setIsDirty(true);
    setSaveMessage("");
  };

  /* ----------------------------------------
     UPDATE FEATURE
  ---------------------------------------- */

  const updateFeature = (id: UICommon["id"], field: keyof UICommon, value: string) => {
    setHome((previous) => ({
      ...previous,
      whyChooseUs: {
        ...previous.whyChooseUs,
        features: previous.whyChooseUs?.features?.map((item) =>
          item.id === id ? { ...item, [field]: value } : item
        ),
      },
    }));

    setIsDirty(true);
    setSaveMessage("");
  };

  /* ----------------------------------------
     ADD FEATURE
  ---------------------------------------- */
  const addFeature = () => {
    setHome((previous) => ({
      ...previous,
      whyChooseUs: {
        ...previous.whyChooseUs,
        features: [
          ...(previous.whyChooseUs?.features ?? []),
          {
            id: Date.now(),
            title: "New Feature",
            description: "Describe this feature.",
          },
        ],
      },
    }));

    setIsDirty(true);
    setSaveMessage("");
  };

  /* ----------------------------------------
     REMOVE FEATURE
  ---------------------------------------- */
  const removeFeature = (id: UICommon["id"]) => {
    setHome((previous) => ({
      ...previous,
      whyChooseUs: {
        ...previous.whyChooseUs,
        features: previous.whyChooseUs?.features?.filter((item) => item.id !== id),
      },
    }));

    setIsDirty(true);
    setSaveMessage("");
  };

  /* ----------------------------------------
     SAVE HOME CONTENT
  ---------------------------------------- */
  const handleSave = async () => {
    try {
      const formData = prepareImageFormData(home, selectedImages, {
        showMessage: (message, type) => {
          setSaveMessage(message);
        },
      });

      // Stop if image validation fails.
      if (!formData) {
        return;
      }
      await homeService.createUpdateHomeContent(formData);
      setIsDirty(false);
      setSelectedImages(INITIAL_SELECTED_IMAGES);

      setSaveMessage("Homepage content saved successfully!");
    } catch (error) {
      console.error("Unable to save homepage content:", error);
      setSaveMessage("Unable to save content. Please try again.");
    }
  };

  /* ----------------------------------------
     RESET HOME CONTENT
  ---------------------------------------- */

  const handleReset = () => {
    const confirmed = window.confirm(
      "Are you sure you want to reset all homepage content to its default values?"
    );

    if (!confirmed) return;
    setHome(DEFAULT_HOME_CONTENT);
    setIsDirty(false);
    setSaveMessage("Homepage content has been reset.");
  };

  /* ----------------------------------------
     INPUT HELPER
  ---------------------------------------- */
  // These helpers return native JSX elements, following the same pattern as ManageAbout.
  // Calling them directly keeps the input DOM node stable between keystrokes.
  const renderInput = (
    label: string,
    value: string | undefined,
    onChange: (value: string) => void,
    placeholder = ""
  ) => (
    <div>
      <label className={`mb-2 block text-sm font-semibold ${headingClass}`}>{label}</label>
      <input
        type="text"
        value={value ?? ""}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className={`w-full rounded-xl border px-4 py-3 text-sm outline-none transition ${inputClass}`}
      />
    </div>
  );

  /* ----------------------------------------
     TEXTAREA HELPER
  ---------------------------------------- */
  const renderTextarea = (
    label: string,
    value: string | undefined,
    onChange: (value: string) => void,
    placeholder = "",
    rows = 4
  ) => (
    <div>
      <label className={`mb-2 block text-sm font-semibold ${headingClass}`}>{label}</label>
      <textarea
        rows={rows}
        value={value ?? ""}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className={`w-full resize-y rounded-xl border px-4 py-3 text-sm outline-none transition ${inputClass}`}
      />
    </div>
  );

  /* ----------------------------------------
     IMAGE UPLOAD HELPER
  ---------------------------------------- */

  const renderHomeImage = (label: string, field: HomeImageField, currentImage?: string | null) => {
    return renderImageUpload({
      label,
      labelClass,
      field,
      imagePreviews,
      handleImageUpload,
      handleRemoveImage,
      currentImage,
    });
  };

  /* ----------------------------------------
     EDITOR
  ---------------------------------------- */
  const renderEditor = () => {
    switch (activeTab) {
      case "header":
        return (
          <>
            <SectionHeading
              title="Header Banner"
              description="Manage the first section visitors see when they open your website."
              headingClass={headingClass}
              mutedClass={mutedClass}
            />

            <div className="space-y-5">
              {renderInput(
                "Eyebrow Text",
                home.header?.eyebrow,
                (value) => updateSection("header", "eyebrow", value),
                ""
              )}

              {renderTextarea(
                "Main Heading",
                home.header?.title,
                (value) => updateSection("header", "title", value),
                "Enter your hero heading"
              )}

              {renderTextarea("Description", home.header?.description, (value) =>
                updateSection("header", "description", value)
              )}

              {renderHomeImage(
                "Upload Header Background Image",
                "headerImage",
                home.header?.imageURL
              )}

              <div className="grid gap-5 sm:grid-cols-2">
                {renderInput("Primary Button Text", home.header?.buttonText, (value) =>
                  updateSection("header", "buttonText", value)
                )}

                {renderInput("Primary Button Link", home.header?.buttonLink, (value) =>
                  updateSection("header", "buttonLink", value)
                )}

                {renderInput("Secondary Button Text", home.header?.secondaryButtonText, (value) =>
                  updateSection("header", "secondaryButtonText", value)
                )}

                {renderInput("Secondary Button Link", home.header?.secondaryButtonLink, (value) =>
                  updateSection("header", "secondaryButtonLink", value)
                )}
              </div>
            </div>
          </>
        );

      /* ----------------------------------------
         INTRODUCTION
      ---------------------------------------- */
      case "introduction":
        return (
          <>
            <SectionHeading
              title="Studio Introduction"
              description="Manage the introductory content about your photography studio."
              headingClass={headingClass}
              mutedClass={mutedClass}
            />

            <div className="space-y-5">
              {renderInput("Eyebrow Text", home?.introduction?.eyebrow, (value) =>
                updateSection("introduction", "eyebrow", value)
              )}

              {renderInput("Section Heading", home?.introduction?.title, (value) =>
                updateSection("introduction", "title", value)
              )}

              {renderTextarea("Description", home?.introduction?.description, (value) =>
                updateSection("introduction", "description", value)
              )}

              {renderHomeImage(
                "Upload Introduction Image",
                "introductionImage",
                home.introduction?.imageURL
              )}

              <div className="grid gap-5 sm:grid-cols-2">
                {renderInput("Button Text", home?.introduction?.buttonText, (value) =>
                  updateSection("introduction", "buttonText", value)
                )}

                {renderInput("Button Link", home?.introduction?.buttonLink, (value) =>
                  updateSection("introduction", "buttonLink", value)
                )}
              </div>
            </div>
          </>
        );

      /* ----------------------------------------
         STATISTICS
      ---------------------------------------- */

      case "statistics":
        return (
          <>
            <SectionHeading
              title="Homepage Statistics"
              description="Edit the numbers and labels shown in your homepage statistics section."
              headingClass={headingClass}
              mutedClass={mutedClass}
            />

            <div className="space-y-4">
              {home.statistics?.map((item, index) => (
                <div
                  key={item.id}
                  className={`grid gap-3 rounded-xl border p-4 sm:grid-cols-[1fr_1fr_auto] ${darkMode ? "border-white/10 bg-[#252525]" : "border-gray-200 bg-[#FCFBF9]"}`}
                >
                  {renderInput(
                    `Statistic ${index + 1} Number`,
                    item.description,
                    (value) => updateStatistic(item.id, "description", value),
                    "500+"
                  )}

                  {renderInput(
                    "Label",
                    item.title,
                    (value) => updateStatistic(item.id, "title", value),
                    "Happy Clients"
                  )}

                  <div className="flex items-end">
                    <button
                      type="button"
                      onClick={() => removeStatistic(item.id)}
                      className="rounded-xl bg-rose-500/10 p-3 text-rose-500 transition hover:bg-rose-500 hover:text-white"
                      title="Remove statistic"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              ))}

              <button
                type="button"
                onClick={addStatistic}
                className="inline-flex items-center gap-2 rounded-xl border border-dashed border-amber-500/50 px-4 py-3 text-sm font-semibold text-amber-500 hover:bg-amber-500/10"
              >
                <Plus size={17} />
                Add Statistic
              </button>
            </div>
          </>
        );

      /* ----------------------------------------
         SERVICES AND GALLERY
      ---------------------------------------- */
      case "services":
      case "gallery": {
        const section = home[activeTab];

        return (
          <>
            <SectionHeading
              title={
                activeTab === "services" ? "Featured Services Section" : "Featured Gallery Section"
              }
              description="Edit the heading and call-to-action displayed above this homepage section."
              headingClass={headingClass}
              mutedClass={mutedClass}
            />

            <div className="space-y-5">
              {renderInput("Eyebrow Text", section?.eyebrow, (value) =>
                updateSection(activeTab, "eyebrow", value)
              )}

              {renderInput("Section Heading", section?.title, (value) =>
                updateSection(activeTab, "title", value)
              )}

              {renderTextarea("Description", section?.description, (value) =>
                updateSection(activeTab, "description", value)
              )}

              <div className="grid gap-5 sm:grid-cols-2">
                {renderInput("Button Text", section?.buttonText, (value) =>
                  updateSection(activeTab, "buttonText", value)
                )}

                {renderInput("Button Link", section?.buttonLink, (value) =>
                  updateSection(activeTab, "buttonLink", value)
                )}
              </div>

              <div
                className={`rounded-xl border p-4 ${darkMode ? "border-amber-400/20 bg-amber-400/5" : "border-amber-200 bg-amber-50"}`}
              >
                <p className={`text-sm font-semibold ${headingClass}`}>Content note</p>
                <p className={`mt-1 text-xs leading-6 ${mutedClass}`}>
                  This editor controls the section heading and button. The actual service cards and
                  gallery images should be loaded from your existing Services and Gallery management
                  data.
                </p>
              </div>
            </div>
          </>
        );
      }

      /* ----------------------------------------
         WHY CHOOSE US
      ---------------------------------------- */

      case "whyChooseUs":
        return (
          <>
            <SectionHeading
              title="Why Choose LensStudio"
              description="Manage the reasons customers should choose your photography studio."
              headingClass={headingClass}
              mutedClass={mutedClass}
            />

            <div className="space-y-5">
              {renderInput("Eyebrow Text", home.whyChooseUs?.eyebrow, (value) =>
                updateSection("whyChooseUs", "eyebrow", value)
              )}

              {renderInput("Section Heading", home.whyChooseUs?.title, (value) =>
                updateSection("whyChooseUs", "title", value)
              )}

              {renderTextarea("Description", home.whyChooseUs?.description, (value) =>
                updateSection("whyChooseUs", "description", value)
              )}

              <div className="flex items-center justify-between">
                <h3 className={`font-bold ${headingClass}`}>Feature Cards</h3>

                <button
                  type="button"
                  onClick={addFeature}
                  className="inline-flex items-center gap-2 rounded-lg bg-amber-400 px-3 py-2 text-xs font-bold text-black hover:bg-amber-300"
                >
                  <Plus size={15} />
                  Add Feature
                </button>
              </div>

              {home.whyChooseUs?.features?.map((item, index) => (
                <div
                  key={item.id}
                  className={`space-y-4 rounded-xl border p-4 ${darkMode ? "border-white/10 bg-[#252525]" : "border-gray-200 bg-[#FCFBF9]"}`}
                >
                  <div className="flex items-center justify-between">
                    <span className={`text-xs font-bold ${mutedClass}`}>FEATURE {index + 1}</span>

                    <button
                      type="button"
                      onClick={() => removeFeature(item.id)}
                      className="rounded-lg p-2 text-rose-500 hover:bg-rose-500/10"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>

                  {renderInput("Feature Title", item.title, (value) =>
                    updateFeature(item.id, "title", value)
                  )}

                  {renderTextarea("Feature Description", item.description, (value) =>
                    updateFeature(item.id, "description", value)
                  )}
                </div>
              ))}
            </div>
          </>
        );

      /* ----------------------------------------
         CALL TO ACTION
      ---------------------------------------- */
      case "callToAction":
        return (
          <>
            <SectionHeading
              title="Final Call To Action"
              description="Manage the final promotional section on your homepage."
              headingClass={headingClass}
              mutedClass={mutedClass}
            />

            <div className="space-y-5">
              {renderInput("Eyebrow Text", home?.callToAction?.eyebrow, (value) =>
                updateSection("callToAction", "eyebrow", value)
              )}

              {renderTextarea("Heading", home?.callToAction?.title, (value) =>
                updateSection("callToAction", "title", value)
              )}

              {renderTextarea("Description", home?.callToAction?.description, (value) =>
                updateSection("callToAction", "description", value)
              )}

              <div className="grid gap-5 sm:grid-cols-2">
                {renderInput("Button Text", home?.callToAction?.buttonText, (value) =>
                  updateSection("callToAction", "buttonText", value)
                )}

                {renderInput("Button Link", home?.callToAction?.buttonLink, (value) =>
                  updateSection("callToAction", "buttonLink", value)
                )}
              </div>
              {renderHomeImage(
                "Upload Call To Action Background Image",
                "callToActionImage",
                home?.callToAction?.imageURL
              )}
            </div>
          </>
        );

      default:
        return null;
    }
  };

  /* ----------------------------------------
     PAGE UI
  ---------------------------------------- */
  return (
    <div className="space-y-6 pb-10">
      {/* Page header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className={`mb-2 flex items-center gap-2 text-sm ${mutedClass}`}>
            <span>Dashboard</span>
            <span>/</span>
            <span className="font-semibold text-amber-500">Home Page</span>
          </div>

          <h1 className={`text-2xl font-bold sm:text-3xl ${headingClass}`}>Home Page Management</h1>

          <p className={`mt-1 text-sm ${mutedClass}`}>
            Manage the content and sections of your public homepage.
          </p>
        </div>

        {/* ACTION BUTTONS */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setShowPreview(true)}
            className={`inline-flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition ${darkMode ? "border-white/10 bg-[#252525] text-white hover:bg-[#303030]" : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50"}`}
          >
            <Eye size={17} />
            Preview
          </button>

          <button
            type="button"
            onClick={handleReset}
            className={`inline-flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition ${darkMode ? "border-white/10 bg-[#252525] text-gray-300 hover:bg-[#303030]" : "border-gray-200 bg-white text-gray-600 hover:bg-gray-50"}`}
          >
            <RotateCcw size={16} />
            Reset
          </button>

          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-5 py-3 text-sm font-bold text-black transition hover:bg-amber-300"
          >
            <Save size={17} />
            Save Changes
          </button>
        </div>
      </div>

      {/* SAVE STATUS */}
      {(saveMessage || isDirty) && (
        <div
          className={`flex items-center gap-2 rounded-xl border p-3 text-sm ${
            saveMessage.includes("successfully") || saveMessage.includes("reset")
              ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-500"
              : "border-amber-500/20 bg-amber-500/10 text-amber-600"
          }`}
        >
          {saveMessage ? (
            <>
              <CheckCircle2 size={17} />
              {saveMessage}
            </>
          ) : (
            <>
              <FileText size={17} />
              You have unsaved changes.
            </>
          )}
        </div>
      )}

      {/* Editor layout */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[260px_minmax(0,1fr)]">
        {/* Tabs */}
        <aside className={`h-fit rounded-2xl border p-3 ${cardClass}`}>
          <p className={`px-3 pb-3 pt-2 text-xs font-bold uppercase tracking-wider ${mutedClass}`}>
            Homepage Sections
          </p>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-1">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;

              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold transition ${
                    active
                      ? "bg-amber-400 text-black"
                      : darkMode
                        ? "text-gray-300 hover:bg-white/5"
                        : "text-gray-600 hover:bg-gray-100"
                  }`}
                >
                  <Icon size={18} />
                  <span>{tab.title}</span>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Form panel */}
        <section className={`min-w-0 rounded-2xl border p-5 shadow-sm sm:p-7 ${cardClass}`}>
          {renderEditor()}

          <div
            className={`mt-8 flex flex-col gap-3 border-t pt-5 sm:flex-row sm:items-center sm:justify-between ${darkMode ? "border-white/10" : "border-gray-100"}`}
          >
            <p className={`text-xs ${mutedClass}`}>
              Changes are not applied to the public homepage until saved.
            </p>

            <button
              type="button"
              onClick={handleSave}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-400 px-5 py-3 text-sm font-bold text-black hover:bg-amber-300"
            >
              <Save size={17} />
              Save Homepage Content
            </button>
          </div>
        </section>
      </div>

      {/* ----------------------------------------
         PREVIEW MODAL
      ---------------------------------------- */}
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
                <h2 className="font-bold">Homepage Preview</h2>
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
            <HomePageView home={home} preview={showPreview} />
          </div>
        </div>
      )}
    </div>
  );
}

export default ManageHome;
