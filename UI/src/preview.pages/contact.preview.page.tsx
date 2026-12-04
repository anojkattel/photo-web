import { useCallback, useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from "react";
import { SOCIAL_ICONS, type ContactContent } from "../UIModel/ui.contact.model";
import type { PageViewProps } from "./preview.page.model";
import UtilityService from "../services/ui.utility.services";
import { Globe, ArrowUpRight, CheckCircle2, Send } from "lucide-react";
import { initialMessageForm, type MessageModel } from "../UIModel/ui.message";
import MessageServices from "../services/message.services";

function formatTime(time: string) {
  if (!time) return "";

  const [hours, minutes] = time.split(":").map(Number);
  const period = hours >= 12 ? "PM" : "AM";
  const formattedHours = hours % 12 || 12;

  return `${formattedHours}:${String(minutes ?? 0).padStart(2, "0")} ${period}`;
}

function ContactView(props: PageViewProps<ContactContent>) {
  const contactContent = props.content;
  const utilityServices = useMemo(() => UtilityService(), []);
  const messageServices = useMemo(() => MessageServices(), []);

  const [formData, setFormData] = useState<MessageModel>(initialMessageForm);
  const [submitted, setSubmitted] = useState(false);
  const [categories, setCategories] = useState<string[]>();
  const [sending, setSending] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const loadCategories = useCallback(async () => {
    try {
      const result = await utilityServices.GetUtilityData();
      setCategories(result.Categories);
    } catch (error) {
      console.error("Failed to load service categories:", error);
    }
  }, [utilityServices]);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  if (!contactContent) return null;

  const contactDetails = [
    ...contactContent.phones.map((phone) => ({
      icon: "☎",
      title: "Call Us",
      value: phone,
      href: `tel:${phone.replace(/[^\d+]/g, "")}`,
    })),
    ...contactContent.emails.map((email) => ({
      icon: "✉",
      title: "Email Us",
      value: email,
      description: "We usually respond within 24 hours.",
      href: `mailto:${email}`,
    })),
    {
      icon: "⌖",
      title: "Visit Our Studio",
      value: contactContent.address,
      description: contactContent.appointmentDescription || "By appointment only.",
      href: contactContent.mapUrl,
    },
  ].filter((detail) => detail.value);

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setSubmitted(false);
    setSubmitError("");
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitted(false);
    setSubmitError("");
    setSending(true);

    try {
      await messageServices.CreateNewMessage(formData);
      setSubmitted(true);
      setFormData(initialMessageForm);
    } catch (error) {
      console.error("Message submission failed:", error);
      setSubmitError("We couldn't send your message. Please try again in a moment.");
    } finally {
      setSending(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-gray-200 bg-gray-50 px-5 py-4 text-gray-800 outline-none transition duration-200 placeholder:text-gray-400 hover:border-gray-300 focus:border-amber-400 focus:bg-white focus:ring-4 focus:ring-amber-400/10";

  const labelClass = "mb-2 block text-sm font-semibold text-gray-700";

  return (
    <div className="min-h-screen overflow-hidden bg-white text-gray-900">
      {/* INTRO */}
      <section className="relative overflow-hidden bg-[#fffaf1] px-6 py-20 text-center md:py-28">
        <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-amber-200/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -right-20 h-80 w-80 rounded-full bg-orange-200/30 blur-3xl" />

        <div className="relative mx-auto max-w-4xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-amber-200 bg-white/80 px-5 py-2 text-xs font-bold uppercase tracking-[0.25em] text-amber-700 shadow-sm">
            <span className="h-2 w-2 rounded-full bg-amber-500" />
            Contact {contactContent.studioName}
          </span>

          <h2 className="mt-7 text-4xl font-bold leading-tight tracking-tight text-gray-900 sm:text-5xl md:text-6xl">
            {contactContent.introTitle}
          </h2>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-gray-600 md:text-lg">
            {contactContent.introDescription}
          </p>

          <div className="mx-auto mt-8 h-1 w-20 rounded-full bg-amber-400" />
        </div>
      </section>

      {/* CONTACT INFORMATION + FORM */}
      <section className="mx-auto grid max-w-7xl gap-12 px-6 py-20 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16 lg:px-8">
        {/* LEFT CONTACT INFORMATION */}
        <div>
          <p className="flex items-center gap-3 text-xs font-bold uppercase tracking-[0.25em] text-amber-600">
            <span className="h-px w-9 bg-amber-500" />
            Get In Touch
          </p>

          <h2 className="mt-5 text-3xl font-bold leading-tight text-gray-900 md:text-4xl">
            We'd Love to Connect
          </h2>

          <p className="mt-5 leading-8 text-gray-600">
            Reach out to us through your preferred channel. Whether it's a booking, collaboration,
            pricing question, or general enquiry, we're always happy to hear from you.
          </p>

          {/* CONTACT CARDS */}
          <div className="mt-9 space-y-4">
            {contactDetails.map((detail, index) => (
              <a
                key={`${detail.title}-${detail.value}-${index}`}
                href={detail.href}
                target={detail.title === "Visit Our Studio" ? "_blank" : undefined}
                rel={detail.title === "Visit Our Studio" ? "noreferrer" : undefined}
                className="group flex items-start gap-4 rounded-2xl border border-gray-100 bg-white p-5 shadow-[0_5px_25px_rgba(0,0,0,0.04)] transition-all duration-300 hover:-translate-y-1 hover:border-amber-200 hover:shadow-[0_12px_35px_rgba(0,0,0,0.08)] sm:p-6"
              >
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-amber-50 text-2xl text-amber-600 transition-all duration-300 group-hover:bg-amber-400 group-hover:text-white">
                  {detail.icon}
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="font-bold text-gray-900">{detail.title}</h3>
                  <p className="mt-1 break-words font-semibold text-amber-700">{detail.value}</p>
                  <p className="mt-2 text-sm leading-6 text-gray-500">{detail.description}</p>
                </div>

                <ArrowUpRight
                  size={20}
                  className="mt-1 shrink-0 text-gray-300 transition-all group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-amber-500"
                />
              </a>
            ))}
          </div>

          {/* WHATSAPP CTA */}
          {contactContent.whatsapp && (
            <a
              href={`https://wa.me/${contactContent.whatsapp.replace(/\D/g, "")}`}
              target="_blank"
              rel="noreferrer"
              className="mt-6 flex items-center justify-between gap-4 rounded-2xl border border-green-100 bg-green-50 p-6 transition-all duration-300 hover:border-green-300 hover:shadow-lg hover:shadow-green-900/5"
            >
              <div>
                <p className="font-bold text-green-800">Prefer WhatsApp?</p>
                <p className="mt-2 text-sm leading-6 text-green-700/80">
                  Chat with our photography team directly.
                </p>
              </div>

              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-green-500 text-xl font-bold text-white shadow-lg shadow-green-500/20">
                W
              </span>
            </a>
          )}
        </div>

        {/* CONTACT FORM */}
        {contactContent.contactFormEnabled && (
          <div
            id="contact-form"
            className="scroll-mt-24 rounded-3xl border border-gray-100 bg-white p-6 shadow-[0_15px_60px_rgba(0,0,0,0.07)] sm:p-8 md:p-10"
          >
            <div className="mb-8">
              <span className="inline-flex rounded-full bg-amber-50 px-4 py-2 text-xs font-bold uppercase tracking-[0.2em] text-amber-700">
                Send Us a Message
              </span>

              <h2 className="mt-5 text-3xl font-bold text-gray-900">Tell Us What You Need</h2>

              <p className="mt-3 text-sm leading-7 text-gray-500">
                Fill out the form below and share a few details about your photography requirements.
              </p>
            </div>

            {submitted && (
              <div className="mb-7 flex items-start gap-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-emerald-800">
                <CheckCircle2 className="mt-0.5 shrink-0" size={23} />

                <div>
                  <p className="font-bold">Message sent successfully!</p>

                  <p className="mt-2 text-sm leading-relaxed text-emerald-700">
                    Thank you for contacting {contactContent.studioName}. Your enquiry has been
                    received successfully. Our team will review your message and get back to you
                    {contactContent.responseTime
                      ? ` within ${contactContent.responseTime}`
                      : " as soon as possible"}
                    . We appreciate your interest in our photography services!
                  </p>
                </div>
              </div>
            )}

            {submitError && (
              <div
                role="alert"
                className="mb-7 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700"
              >
                {submitError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* NAME + EMAIL */}
              <div className="grid gap-6 sm:grid-cols-2">
                <div>
                  <label htmlFor="name" className={labelClass}>
                    Full Name *
                  </label>

                  <input
                    id="name"
                    type="text"
                    name="name"
                    required
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Enter your name"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label htmlFor="email" className={labelClass}>
                    Email Address *
                  </label>

                  <input
                    id="email"
                    type="email"
                    name="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    className={inputClass}
                  />
                </div>
              </div>

              {/* PHONE + SERVICE */}
              <div className="grid gap-6 sm:grid-cols-2">
                <div>
                  <label htmlFor="phone" className={labelClass}>
                    Phone Number
                  </label>

                  <input
                    id="phone"
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="+977 98XXXXXXXX"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label htmlFor="service" className={labelClass}>
                    Interested Service *
                  </label>

                  <select
                    id="service"
                    name="service"
                    required
                    value={formData.service}
                    onChange={handleChange}
                    className={inputClass}
                  >
                    <option value="">Select a service</option>
                    {categories?.map((service) => (
                      <option key={service} value={service}>
                        {service}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* SUBJECT */}
              <div>
                <label htmlFor="subject" className={labelClass}>
                  Subject
                </label>

                <input
                  id="subject"
                  type="text"
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  placeholder="What would you like to discuss?"
                  className={inputClass}
                />
              </div>

              {/* MESSAGE */}
              <div>
                <label htmlFor="message" className={labelClass}>
                  Your Message *
                </label>

                <textarea
                  id="message"
                  name="message"
                  rows={5}
                  required
                  minLength={10}
                  value={formData.message}
                  onChange={handleChange}
                  placeholder="Tell us about your event, preferred location, photography style, or any questions..."
                  className={`${inputClass} resize-y`}
                />
              </div>

              {/* SUBMIT */}
              <button
                type="submit"
                disabled={sending}
                className="flex w-full items-center justify-center gap-3 rounded-full bg-amber-400 px-8 py-4 font-bold text-gray-950 shadow-lg shadow-amber-400/20 transition-all duration-300 hover:-translate-y-0.5 hover:bg-amber-300 hover:shadow-xl hover:shadow-amber-400/25 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {sending ? "Sending Message..." : "Send Your Enquiry"}
                {!sending && <Send size={18} />}
              </button>

              <p className="text-center text-xs leading-6 text-gray-400">
                By submitting this form, you agree to be contacted about your enquiry. Your
                information will be handled by our team to respond to your message.
              </p>
            </form>
          </div>
        )}
      </section>

      {/* SOCIAL MEDIA */}
      <section className="border-y border-gray-100 bg-[#fafafa] px-6 py-20 md:py-24">
        <div className="mx-auto max-w-7xl">
          <div className="text-center">
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-amber-600">
              Follow Our Journey
            </p>

            <h2 className="mt-5 text-3xl font-bold text-gray-900 md:text-5xl">
              Let's Connect on <span className="text-amber-600">Social Media.</span>
            </h2>

            <p className="mx-auto mt-5 max-w-xl leading-8 text-gray-500">
              Follow our latest photography work, behind-the-scenes moments, creative ideas, and
              upcoming events.
            </p>
          </div>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {contactContent.socialLinks.map((social, index) => {
              const SocialIcon = SOCIAL_ICONS[social.icon?.toLowerCase()] || Globe;

              return (
                <a
                  key={`${social.socialMediaName}-${index}`}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center gap-4 rounded-2xl border border-gray-100 bg-white p-5 shadow-[0_5px_20px_rgba(0,0,0,0.035)] transition-all duration-300 hover:-translate-y-1 hover:border-amber-200 hover:shadow-lg"
                >
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600 transition-colors group-hover:bg-amber-400 group-hover:text-white">
                    <SocialIcon size={22} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-gray-900">{social.socialMediaName}</p>

                    <p className="truncate text-sm text-gray-500">{social.username}</p>
                  </div>

                  <ArrowUpRight
                    size={19}
                    className="shrink-0 text-gray-300 transition-all group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-amber-500"
                  />
                </a>
              );
            })}
          </div>
        </div>
      </section>

      {/* BUSINESS HOURS + LOCATION */}
      <section className="mx-auto grid max-w-7xl gap-8 px-6 py-20 md:grid-cols-2 lg:px-8">
        {/* BUSINESS HOURS */}
        <div className="rounded-3xl border border-gray-100 bg-white p-7 shadow-[0_10px_40px_rgba(0,0,0,0.05)] md:p-10">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-amber-600">
            When We're Available
          </p>

          <h2 className="mt-5 text-3xl font-bold text-gray-900">Studio Opening Hours</h2>

          <div className="mt-8 space-y-5">
            {contactContent.businessHours.map((hours) => (
              <div
                key={hours.day}
                className="flex items-center justify-between gap-4 border-b border-gray-100 pb-4"
              >
                <span className="font-medium text-gray-600">{hours.day}</span>

                <span className="text-right text-sm font-bold text-amber-700">
                  {hours.closed
                    ? "By Appointment"
                    : `${formatTime(hours.open)} – ${formatTime(hours.close)}`}
                </span>
              </div>
            ))}
          </div>

          <p className="mt-7 text-sm leading-7 text-gray-500">
            Event bookings outside regular business hours can be arranged in advance.
          </p>
        </div>

        {/* LOCATION MAP */}
        <div className="overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-[0_10px_40px_rgba(0,0,0,0.05)]">
          <a
            href={contactContent.mapUrl}
            target="_blank"
            rel="noreferrer"
            aria-label="Open studio location in Google Maps"
            className="group relative block min-h-[300px] cursor-pointer overflow-hidden"
          >
            <iframe
              title={`${contactContent.studioName} location map`}
              src={`https://maps.google.com/maps?q=${encodeURIComponent(
                contactContent.address
              )}&output=embed`}
              width="100%"
              height="300"
              loading="lazy"
              className="pointer-events-none absolute inset-0 h-full w-full border-0 grayscale transition duration-500 group-hover:grayscale-0"
            />

            <div className="absolute inset-0 flex items-center justify-center bg-black/0 transition group-hover:bg-black/10">
              <span className="translate-y-3 rounded-full bg-amber-400 px-6 py-3 font-bold text-gray-950 opacity-0 shadow-xl transition duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                Open in Google Maps ↗
              </span>
            </div>
          </a>

          <div className="p-7 md:p-8">
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-amber-600">
              Find Our Studio
            </p>

            <h3 className="mt-4 text-2xl font-bold text-gray-900">{contactContent.address}</h3>

            <p className="mt-3 text-sm leading-7 text-gray-500">
              Visit us to discuss your photography ideas, explore creative concepts, and plan your
              next session.
            </p>

            <a
              href={contactContent.mapUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-5 inline-flex items-center gap-2 font-bold text-amber-700 transition hover:text-amber-600"
            >
              Get Directions
              <ArrowUpRight size={17} />
            </a>
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="relative overflow-hidden border-t border-amber-200/30 bg-[#fff8e9] px-6 py-20 text-center md:py-24">
        <div className="pointer-events-none absolute -left-20 top-0 h-64 w-64 rounded-full bg-amber-200/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -right-20 h-72 w-72 rounded-full bg-orange-200/30 blur-3xl" />

        <div className="relative mx-auto max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-amber-700">
            Your Memories Matter
          </p>

          <h2 className="mt-5 text-3xl font-bold leading-tight text-gray-900 md:text-5xl">
            Ready to Make Something Unforgettable?
          </h2>

          <p className="mx-auto mt-5 max-w-xl leading-8 text-gray-600">
            Tell us your idea. We'll help turn your special moments into photographs you'll treasure
            forever.
          </p>

          <a
            href="#contact-form"
            className="mt-8 inline-flex items-center gap-3 rounded-full bg-amber-400 px-9 py-4 font-bold text-gray-950 shadow-lg shadow-amber-400/20 transition-all duration-300 hover:-translate-y-1 hover:bg-amber-300 hover:shadow-xl"
          >
            Start a Conversation
            <ArrowUpRight size={19} />
          </a>
        </div>
      </section>
    </div>
  );
}

export default ContactView;
