import { useCallback, useEffect, useMemo, useState } from "react";
import { useOutletContext } from "react-router-dom";
import {
  Save,
  Phone,
  Mail,
  Clock,
  MessageCircle,
  Plus,
  Trash2,
  Eye,
  CheckCircle2,
  Contact,
  LoaderCircle,
  X,
} from "lucide-react";

import ContactView from "../../preview.pages/contact.preview.page";
import ContactServices from "../../services/contact.services";
import {
  INITIAL_CONTACT_CONTENT,
  type ContactContent,
  type BusinessHour,
  type SocialLink,
  type TabId,
  type Tab,
  SOCIAL_ICON_OPTIONS,
  CONTACT_TABS,
} from "../../UIModel/ui.contact.model";

const SECTION_CLASS = "mb-7";

type ContactErrorKey = keyof ContactContent | `socialLinks-${number}`;
type ContactErrors = Partial<Record<ContactErrorKey, string>>;

function getErrorMessage(error: unknown) {
  if (error instanceof Error) return error.message;
  return "Something went wrong. Please try again.";
}

function isValidHttpUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

export default function ManageContact() {
  const outletContext = useOutletContext<{ darkMode?: boolean }>();
  const contactService = useMemo(() => ContactServices(), []);
  const isDark = outletContext?.darkMode ?? false;

  const [contact, setContact] = useState<ContactContent>(INITIAL_CONTACT_CONTENT);
  const [activeTab, setActiveTab] = useState<TabId>("general");
  const [showPreview, setShowPreview] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");
  const [errors, setErrors] = useState<ContactErrors>({});

  const card = isDark ? "border-white/10 bg-[#1C1C1C]" : "border-[#EAE8E1] bg-white";

  const cardBorder = isDark ? "border-white/10" : "border-[#EAE8E1]";
  const heading = isDark ? "text-white" : "text-[#22231F]";
  const muted = isDark ? "text-gray-400" : "text-[#88877F]";

  const inputClass = `w-full rounded-xl border px-4 py-3 text-sm outline-none transition focus:border-amber-400 focus:ring-2 focus:ring-amber-400/10 disabled:cursor-not-allowed disabled:opacity-50 ${
    isDark
      ? "border-white/10 bg-[#252525] text-white placeholder:text-gray-500"
      : "border-[#EAE8E1] bg-[#FAFAF8] text-[#22231F] placeholder:text-gray-400"
  }`;

  const setField = useCallback(
    <K extends keyof ContactContent>(field: K, value: ContactContent[K]) => {
      setContact((previous) => ({
        ...previous,
        [field]: value,
      }));

      setErrors((previous) => {
        if (!previous[field]) return previous;

        const next = { ...previous };
        delete next[field];
        return next;
      });
    },
    []
  );

  const loadContact = useCallback(async () => {
    setLoading(true);

    try {
      const response = await contactService.getContactContent();
      const data = response;

      if (data && typeof data === "object") {
        setContact({
          ...INITIAL_CONTACT_CONTENT,
          ...data,
          phones: Array.isArray(data.phones) ? data.phones : INITIAL_CONTACT_CONTENT.phones,
          emails: Array.isArray(data.emails) ? data.emails : INITIAL_CONTACT_CONTENT.emails,
          businessHours: Array.isArray(data.businessHours)
            ? data.businessHours
            : INITIAL_CONTACT_CONTENT.businessHours,
          socialLinks: Array.isArray(data.socialLinks)
            ? data.socialLinks
            : INITIAL_CONTACT_CONTENT.socialLinks,
          services: Array.isArray(data.services) ? data.services : INITIAL_CONTACT_CONTENT.services,
        });
      }
    } catch (error) {
      console.error("Failed to load contact content:", error);
      setSaveMessage(`Could not load contact details: ${getErrorMessage(error)}`);
    } finally {
      setLoading(false);
    }
  }, [contactService]);

  useEffect(() => {
    void loadContact();
  }, [loadContact]);

  const updatePhone = (index: number, value: string) => {
    setField(
      "phones",
      contact.phones.map((phone, i) => (i === index ? value : phone))
    );
  };

  const updateEmail = (index: number, value: string) => {
    setField(
      "emails",
      contact.emails.map((email, i) => (i === index ? value : email))
    );
  };

  const addPhone = () => {
    setField("phones", [...contact.phones, ""]);
  };

  const removePhone = (index: number) => {
    setField(
      "phones",
      contact.phones.filter((_, i) => i !== index)
    );
  };

  const addEmail = () => {
    setField("emails", [...contact.emails, ""]);
  };

  const removeEmail = (index: number) => {
    setField(
      "emails",
      contact.emails.filter((_, i) => i !== index)
    );
  };

  const updateBusinessHour = <K extends keyof BusinessHour>(
    index: number,
    field: K,
    value: BusinessHour[K]
  ) => {
    setField(
      "businessHours",
      contact.businessHours.map((hour, i) => (i === index ? { ...hour, [field]: value } : hour))
    );
  };

  const updateSocial = <K extends keyof SocialLink>(
    index: number,
    field: K,
    value: SocialLink[K]
  ) => {
    setField(
      "socialLinks",
      contact.socialLinks.map((social, i) => (i === index ? { ...social, [field]: value } : social))
    );

    setErrors((previous) => {
      const next = { ...previous };
      delete next[`socialLinks-${index}`];
      return next;
    });
  };

  const addSocial = () => {
    setField("socialLinks", [
      ...contact.socialLinks,
      {
        socialMediaName: "",
        url: "",
        username: "",
        icon: "",
      },
    ]);
  };

  const removeSocial = (index: number) => {
    setField(
      "socialLinks",
      contact.socialLinks.filter((_, i) => i !== index)
    );
  };

  const validateContact = (): boolean => {
    const nextErrors: ContactErrors = {};

    if (!contact.studioName.trim()) {
      nextErrors.studioName = "Studio name is required.";
    }

    if (!contact.address.trim()) {
      nextErrors.address = "Studio address is required.";
    }

    const validEmails = contact.emails.filter((email) => email.trim());

    if (validEmails.length === 0) {
      nextErrors.emails = "At least one email address is required.";
    } else if (validEmails.some((email) => !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))) {
      nextErrors.emails = "Please enter valid email addresses.";
    }

    const validPhones = contact.phones.filter((phone) => phone.trim());

    if (validPhones.length === 0) {
      nextErrors.phones = "At least one phone number is required.";
    }

    if (contact.mapUrl.trim() && !isValidHttpUrl(contact.mapUrl.trim())) {
      nextErrors.mapUrl = "Please enter a valid map URL.";
    }

    if (contact.website.trim() && !isValidHttpUrl(contact.website.trim())) {
      nextErrors.website = "Please enter a valid website URL.";
    }

    contact.socialLinks.forEach((social, index) => {
      if (!social.url.trim()) return;

      if (!isValidHttpUrl(social.url.trim())) {
        nextErrors[`socialLinks-${index}`] = `Please enter a valid URL for ${
          social.socialMediaName || "this social profile"
        }.`;
      }
    });

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const persistContact = async (content: ContactContent) => {
    await contactService.createUpdateContactService(content);
  };

  const handleSave = async () => {
    if (saving || !validateContact()) return;

    const cleanedContact: ContactContent = {
      ...contact,
      phones: contact.phones.filter((phone) => phone.trim()),
      emails: contact.emails.filter((email) => email.trim()),
      socialLinks: contact.socialLinks.filter(
        (social) =>
          social.socialMediaName.trim() ||
          social.url.trim() ||
          social.username.trim() ||
          social.icon.trim()
      ),
    };

    setSaving(true);
    setSaveMessage("");

    try {
      await persistContact(cleanedContact);

      setContact(cleanedContact);
      setErrors({});
      setSaveMessage("Contact details saved successfully!");

      window.dispatchEvent(
        new CustomEvent("lensstudio-contact-updated", {
          detail: cleanedContact,
        })
      );
    } catch (error) {
      console.error("Failed to save contact details:", error);
      setSaveMessage(`Could not save contact details: ${getErrorMessage(error)}`);
    } finally {
      setSaving(false);
    }
  };

  const renderFieldError = (key: ContactErrorKey) =>
    errors[key] ? <p className="mt-1 text-xs text-red-500">{errors[key]}</p> : null;

  const renderTabButton = (tab: Tab) => {
    const Icon = tab.icon;

    return (
      <button
        key={tab.id}
        type="button"
        onClick={() => setActiveTab(tab.id)}
        className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold transition ${
          activeTab === tab.id
            ? "bg-amber-400 text-black"
            : isDark
              ? "text-gray-400 hover:bg-white/5 hover:text-white"
              : "text-gray-600 hover:bg-[#F5F4EF] hover:text-black"
        }`}
      >
        <Icon size={18} />
        <span>{tab.label}</span>
      </button>
    );
  };

  return (
    <div className={`min-h-screen ${isDark ? "text-white" : "text-[#22231F]"}`}>
      {/* Page Header */}
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm text-amber-500">
            <Contact size={17} />
            <span className="font-semibold">Website Management</span>
          </div>

          <h1 className={`text-2xl font-bold sm:text-3xl ${heading}`}>Contact Details</h1>

          <p className={`mt-2 text-sm ${muted}`}>
            Manage your studio's public contact information and availability.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => setShowPreview(true)}
            disabled={loading}
            className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition hover:border-amber-400 hover:text-amber-500 disabled:opacity-50 ${cardBorder}`}
          >
            <Eye size={17} />
            Preview
          </button>

          <button
            type="button"
            onClick={handleSave}
            disabled={loading || saving}
            className="flex items-center gap-2 rounded-xl bg-amber-400 px-5 py-3 text-sm font-bold text-black shadow-lg shadow-amber-400/20 transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? <LoaderCircle size={17} className="animate-spin" /> : <Save size={17} />}
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </div>

      {/* Save feedback */}
      {saveMessage && (
        <div className="mb-6 flex items-center gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm font-medium text-emerald-500">
          <CheckCircle2 size={19} />
          <span>{saveMessage}</span>

          <button
            type="button"
            onClick={() => setSaveMessage("")}
            className="ml-auto rounded-md p-1 hover:bg-emerald-500/10"
            aria-label="Dismiss message"
          >
            <X size={15} />
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[260px_minmax(0,1fr)]">
        {/* Sidebar tabs */}
        <aside className={`h-fit rounded-2xl border p-4 ${card}`}>
          <p className={`mb-4 px-3 text-xs font-bold uppercase tracking-widest ${muted}`}>
            Contact Settings
          </p>

          <div className="space-y-2">{CONTACT_TABS.map(renderTabButton)}</div>
        </aside>

        {/* Main Form */}
        <main className={`min-w-0 rounded-2xl border p-5 sm:p-7 ${card}`}>
          {loading ? (
            <div className={`flex min-h-64 items-center justify-center gap-3 text-sm ${muted}`}>
              <LoaderCircle size={20} className="animate-spin text-amber-500" />
              Loading contact details...
            </div>
          ) : (
            <>
              {/* General Information */}
              {activeTab === "general" && (
                <section className={SECTION_CLASS}>
                  <div className="mb-6">
                    <h2 className={`text-xl font-bold ${heading}`}>General Information</h2>
                    <p className={`mt-1 text-sm ${muted}`}>
                      Basic information about your photography studio.
                    </p>
                  </div>

                  <div className="space-y-5">
                    <div>
                      <label className={`mb-2 block text-sm font-semibold ${heading}`}>
                        Studio Name *
                      </label>
                      <input
                        value={contact.studioName}
                        onChange={(e) => setField("studioName", e.target.value)}
                        placeholder="Enter studio name"
                        className={inputClass}
                      />
                      {renderFieldError("studioName")}
                    </div>

                    <div>
                      <label className={`mb-2 block text-sm font-semibold ${heading}`}>
                        Studio Tagline
                      </label>
                      <input
                        value={contact.tagline}
                        onChange={(e) => setField("tagline", e.target.value)}
                        placeholder="Your studio tagline"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className={`mb-2 block text-sm font-semibold ${heading}`}>
                        Website URL
                      </label>
                      <input
                        value={contact.website}
                        onChange={(e) => setField("website", e.target.value)}
                        placeholder="https://example.com"
                        className={inputClass}
                      />
                      {renderFieldError("website")}
                    </div>

                    <div>
                      <label className={`mb-2 block text-sm font-semibold ${heading}`}>
                        Studio Address *
                      </label>
                      <textarea
                        rows={3}
                        value={contact.address}
                        onChange={(e) => setField("address", e.target.value)}
                        placeholder="Enter complete studio address"
                        className={`${inputClass} resize-y`}
                      />
                      {renderFieldError("address")}
                    </div>

                    <div>
                      <label className={`mb-2 block text-sm font-semibold ${heading}`}>
                        Google Maps URL
                      </label>
                      <input
                        value={contact.mapUrl}
                        onChange={(e) => setField("mapUrl", e.target.value)}
                        placeholder="https://maps.google.com/..."
                        className={inputClass}
                      />
                      {renderFieldError("mapUrl")}
                      <p className={`mt-2 text-xs ${muted}`}>
                        Paste your Google Maps share link to display your studio location.
                      </p>
                    </div>
                  </div>
                </section>
              )}

              {/* Contact Information */}
              {activeTab === "contact" && (
                <section className={SECTION_CLASS}>
                  <div className="mb-6">
                    <h2 className={`text-xl font-bold ${heading}`}>Contact Information</h2>
                    <p className={`mt-1 text-sm ${muted}`}>
                      Manage phone numbers, email addresses, and WhatsApp contact.
                    </p>
                  </div>

                  {/* Phone numbers */}
                  <div className="mb-8">
                    <div className="mb-3 flex items-center justify-between">
                      <label className={`flex items-center gap-2 text-sm font-semibold ${heading}`}>
                        <Phone size={17} className="text-amber-500" />
                        Phone Numbers
                      </label>

                      <button
                        type="button"
                        onClick={addPhone}
                        className="flex items-center gap-1 text-xs font-bold text-amber-500 hover:text-amber-400"
                      >
                        <Plus size={15} />
                        Add Phone
                      </button>
                    </div>

                    <div className="space-y-3">
                      {contact.phones.map((phone, index) => (
                        <div key={index} className="flex gap-2">
                          <input
                            value={phone}
                            onChange={(e) => updatePhone(index, e.target.value)}
                            placeholder="+977 980-000-0000"
                            className={inputClass}
                          />

                          {contact.phones.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removePhone(index)}
                              className="rounded-xl border border-red-500/20 px-3 text-red-500 hover:bg-red-500/10"
                              aria-label="Remove phone number"
                            >
                              <Trash2 size={17} />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>

                    {renderFieldError("phones")}
                  </div>

                  {/* Email addresses */}
                  <div className="mb-8">
                    <div className="mb-3 flex items-center justify-between">
                      <label className={`flex items-center gap-2 text-sm font-semibold ${heading}`}>
                        <Mail size={17} className="text-amber-500" />
                        Email Addresses
                      </label>

                      <button
                        type="button"
                        onClick={addEmail}
                        className="flex items-center gap-1 text-xs font-bold text-amber-500 hover:text-amber-400"
                      >
                        <Plus size={15} />
                        Add Email
                      </button>
                    </div>

                    <div className="space-y-3">
                      {contact.emails.map((email, index) => (
                        <div key={index} className="flex gap-2">
                          <input
                            type="email"
                            value={email}
                            onChange={(e) => updateEmail(index, e.target.value)}
                            placeholder="hello@example.com"
                            className={inputClass}
                          />

                          {contact.emails.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removeEmail(index)}
                              className="rounded-xl border border-red-500/20 px-3 text-red-500 hover:bg-red-500/10"
                              aria-label="Remove email address"
                            >
                              <Trash2 size={17} />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>

                    {renderFieldError("emails")}
                  </div>

                  {/* WhatsApp */}
                  <div>
                    <label
                      className={`mb-2 flex items-center gap-2 text-sm font-semibold ${heading}`}
                    >
                      <MessageCircle size={17} className="text-emerald-500" />
                      WhatsApp Number
                    </label>

                    <input
                      value={contact.whatsapp}
                      onChange={(e) => setField("whatsapp", e.target.value)}
                      placeholder="9779800000000"
                      className={inputClass}
                    />

                    <p className={`mt-2 text-xs ${muted}`}>
                      Include the country code without +, spaces, or dashes.
                    </p>
                  </div>
                </section>
              )}

              {/* Business Hours */}
              {activeTab === "hours" && (
                <section className={SECTION_CLASS}>
                  <div className="mb-6">
                    <h2 className={`text-xl font-bold ${heading}`}>Business Hours</h2>
                    <p className={`mt-1 text-sm ${muted}`}>
                      Set your studio's weekly opening and closing hours.
                    </p>
                  </div>

                  <div className="space-y-3">
                    {contact.businessHours.map((hour, index) => (
                      <div
                        key={`${hour.day}-${index}`}
                        className={`grid grid-cols-1 items-center gap-3 rounded-xl border p-4 sm:grid-cols-[1fr_1fr_1fr_auto] ${cardBorder}`}
                      >
                        <span className={`text-sm font-semibold ${heading}`}>{hour.day}</span>

                        <input
                          type="time"
                          value={hour.open}
                          disabled={hour.closed}
                          onChange={(e) => updateBusinessHour(index, "open", e.target.value)}
                          className={inputClass}
                        />

                        <input
                          type="time"
                          value={hour.close}
                          disabled={hour.closed}
                          onChange={(e) => updateBusinessHour(index, "close", e.target.value)}
                          className={inputClass}
                        />

                        <label className="flex items-center gap-2 text-sm">
                          <input
                            type="checkbox"
                            checked={hour.closed}
                            onChange={(e) => updateBusinessHour(index, "closed", e.target.checked)}
                            className="h-4 w-4 accent-amber-400"
                          />
                          <span className={muted}>Closed</span>
                        </label>
                      </div>
                    ))}
                  </div>

                  <div
                    className={`mt-5 rounded-xl border border-amber-400/20 bg-amber-400/5 p-4 text-sm ${muted}`}
                  >
                    <div className="flex items-start gap-2">
                      <Clock size={18} className="shrink-0 text-amber-500" />
                      <p>
                        These hours are displayed as your studio's regular business hours. Special
                        holiday or event schedules can be managed separately.
                      </p>
                    </div>
                  </div>
                </section>
              )}

              {/* Social Media */}
              {activeTab === "social" && (
                <section className={SECTION_CLASS}>
                  <div className="mb-6">
                    <h2 className={`text-xl font-bold ${heading}`}>Social Media Links</h2>
                    <p className={`mt-1 text-sm ${muted}`}>
                      Add profiles and select the icon that should appear on your public page.
                    </p>
                  </div>

                  <div className="space-y-5">
                    {contact.socialLinks.map((social, index) => (
                      <div key={index} className={`rounded-xl border p-4 ${cardBorder}`}>
                        <div className="mb-4 flex items-center justify-between">
                          <p className={`text-sm font-semibold ${heading}`}>
                            Social profile {index + 1}
                          </p>

                          <button
                            type="button"
                            onClick={() => removeSocial(index)}
                            className="rounded-lg p-2 text-red-500 hover:bg-red-500/10"
                            aria-label="Remove social profile"
                          >
                            <Trash2 size={17} />
                          </button>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                          <div>
                            <label className={`mb-2 block text-sm font-semibold ${heading}`}>
                              Social Media Name
                            </label>
                            <input
                              value={social.socialMediaName}
                              onChange={(e) =>
                                updateSocial(index, "socialMediaName", e.target.value)
                              }
                              placeholder="Instagram"
                              className={inputClass}
                            />
                          </div>

                          <div>
                            <label className={`mb-2 block text-sm font-semibold ${heading}`}>
                              Icon
                            </label>
                            <select
                              value={social.icon}
                              onChange={(e) => updateSocial(index, "icon", e.target.value)}
                              className={inputClass}
                            >
                              <option value="">Select an icon</option>
                              {SOCIAL_ICON_OPTIONS.map((option) => (
                                <option key={option.value} value={option.value}>
                                  {option.label}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div>
                            <label className={`mb-2 block text-sm font-semibold ${heading}`}>
                              Profile URL
                            </label>
                            <input
                              value={social.url}
                              onChange={(e) => updateSocial(index, "url", e.target.value)}
                              placeholder="https://instagram.com/yourprofile"
                              className={inputClass}
                            />
                            {renderFieldError(`socialLinks-${index}`)}
                          </div>

                          <div>
                            <label className={`mb-2 block text-sm font-semibold ${heading}`}>
                              Username
                            </label>
                            <input
                              value={social.username}
                              onChange={(e) => updateSocial(index, "username", e.target.value)}
                              placeholder="@yourprofile"
                              className={inputClass}
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={addSocial}
                    className="mt-5 flex items-center gap-2 rounded-xl border border-amber-400/30 px-4 py-3 text-sm font-semibold text-amber-500 transition hover:bg-amber-400/10"
                  >
                    <Plus size={17} />
                    Add Social Profile
                  </button>
                </section>
              )}
            </>
          )}
        </main>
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
                <h2 className="font-bold">Contact Page Preview</h2>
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

            <ContactView content={contact} />
          </div>
        </div>
      )}
    </div>
  );
}
