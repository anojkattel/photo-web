
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";

const services = [
  {
    id: "wedding",
    name: "Wedding Photography",
    description: "Capture every beautiful moment of your special day.",
    icon: "💍",
    image:
      "https://images.unsplash.com/photo-1519741497674-611481863552?w=800",
  },
  {
    id: "birthday",
    name: "Birthday Photography",
    description: "Celebrate another year with unforgettable memories.",
    icon: "🎂",
    image:
      "https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=800",
  },
  {
    id: "prewedding",
    name: "Pre-Wedding Photography",
    description: "Tell your love story through beautiful photographs.",
    icon: "❤️",
    image:
      "https://images.unsplash.com/photo-1537633552985-df8429e8048b?w=800",
  },
  {
    id: "family",
    name: "Family Photography",
    description: "Preserve the moments you share with your loved ones.",
    icon: "👨‍👩‍👧",
    image:
      "https://images.unsplash.com/photo-1511895426328-dc8714191300?w=800",
  },
  {
    id: "anniversary",
    name: "Anniversary Photography",
    description: "Celebrate your journey and the memories you've made.",
    icon: "🌹",
    image:
      "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=800",
  },
  {
    id: "portrait",
    name: "Portrait Photography",
    description: "Show your personality with professional portraits.",
    icon: "📸",
    image:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=800",
  },
  {
    id: "corporate",
    name: "Corporate & Events",
    description: "Professional photography for important occasions.",
    icon: "🏢",
    image:
      "https://images.unsplash.com/photo-1511578314322-379afb476865?w=800",
  },
  {
    id: "fashion",
    name: "Fashion & Product",
    description: "Creative images that bring your brand to life.",
    icon: "✨",
    image:
      "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=800",
  },
];

const packages = [
  {
    id: "essential",
    name: "Essential",
    price: 149,
    duration: "2 hours",
    photos: "50 edited photos",
    photographers: "1 photographer",
    features: [
      "Professional photography",
      "50 edited digital photos",
      "Online photo gallery",
      "Digital delivery",
    ],
  },
  {
    id: "professional",
    name: "Professional",
    price: 349,
    duration: "4 hours",
    photos: "150 edited photos",
    photographers: "1 photographer",
    popular: true,
    features: [
      "Everything in Essential",
      "150 edited digital photos",
      "Advanced photo retouching",
      "Priority editing",
      "Online private gallery",
    ],
  },
  {
    id: "premium",
    name: "Premium",
    price: 699,
    duration: "8 hours",
    photos: "300+ edited photos",
    photographers: "2 photographers",
    features: [
      "Everything in Professional",
      "300+ edited digital photos",
      "Two professional photographers",
      "Premium photo album",
      "Priority delivery",
    ],
  },
];

const steps = [
  { number: 1, title: "Service", subtitle: "Choose experience" },
  { number: 2, title: "Package", subtitle: "Select coverage" },
  { number: 3, title: "Details", subtitle: "Event information" },
  { number: 4, title: "Review", subtitle: "Confirm request" },
];

const initialForm = {
  name: "",
  email: "",
  phone: "",
  eventDate: "",
  eventTime: "",
  location: "",
  eventDuration: "",
  guests: "",
  contactMethod: "WhatsApp",
  subject: "",
  message: "",
  terms: false,
};

const inputClass =
  "w-full rounded-xl border border-white/10 bg-[#202020] px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-gray-500 focus:border-amber-400 focus:ring-2 focus:ring-amber-400/10";

const labelClass =
  "mb-2 block text-sm font-medium text-gray-300";

function SectionTitle({ eyebrow, title, description }) {
  return (
    <div className="mb-8">
      <p className="mb-2 text-xs font-bold uppercase tracking-[0.25em] text-amber-400">
        {eyebrow}
      </p>
      <h2 className="text-2xl font-bold text-white sm:text-3xl">
        {title}
      </h2>
      <p className="mt-2 text-sm leading-6 text-gray-400">
        {description}
      </p>
    </div>
  );
}

function BookingSummary({
  selectedService,
  selectedPackage,
  form,
}) {
  return (
    <aside className="rounded-2xl border border-white/10 bg-[#191919] p-5 sm:p-6">
      <div className="mb-5 flex items-center justify-between">
        <h3 className="text-lg font-bold text-white">
          Booking Summary
        </h3>
        <span className="rounded-full bg-amber-400/10 px-3 py-1 text-xs font-semibold text-amber-400">
          Your selection
        </span>
      </div>

      <div className="space-y-4">
        <div>
          <p className="text-xs text-gray-500">Photography service</p>
          <p className="mt-1 font-medium text-white">
            {selectedService?.name || "Not selected"}
          </p>
        </div>

        <div className="h-px bg-white/10" />

        <div>
          <p className="text-xs text-gray-500">Selected package</p>
          <p className="mt-1 font-medium text-white">
            {selectedPackage?.name || "Not selected"}
          </p>
        </div>

        <div className="h-px bg-white/10" />

        <div>
          <p className="text-xs text-gray-500">Event date</p>
          <p className="mt-1 font-medium text-white">
            {form.eventDate || "Not selected"}
          </p>
        </div>

        <div>
          <p className="text-xs text-gray-500">Event location</p>
          <p className="mt-1 font-medium text-white">
            {form.location || "Not provided"}
          </p>
        </div>

        <div className="h-px bg-white/10" />

        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-400">
            Estimated total
          </span>
          <span className="text-2xl font-bold text-amber-400">
            ${selectedPackage?.price || 0}
          </span>
        </div>

        <p className="text-xs leading-5 text-gray-500">
          Demo prices only. Final pricing and any applicable
          travel or additional service charges will be confirmed
          by our team.
        </p>
      </div>
    </aside>
  );
}

function Booking() {
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedService, setSelectedService] = useState(null);
  const [selectedPackage, setSelectedPackage] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [bookingReference, setBookingReference] = useState("");

  const minDate = new Date(
    Date.now() - new Date().getTimezoneOffset() * 60000
  )
    .toISOString()
    .split("T")[0];

  const selectedServiceData = useMemo(
    () => services.find((item) => item.id === selectedService),
    [selectedService]
  );

  const selectedPackageData = useMemo(
    () => packages.find((item) => item.id === selectedPackage),
    [selectedPackage]
  );

  const updateForm = (field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [field]: "",
    }));
  };

  const validateStep = () => {
    const nextErrors = {};

    if (currentStep === 1 && !selectedService) {
      nextErrors.service = "Please choose a photography service.";
    }

    if (currentStep === 2 && !selectedPackage) {
      nextErrors.package = "Please select a package.";
    }

    if (currentStep === 3) {
      if (!form.name.trim()) {
        nextErrors.name = "Please enter your full name.";
      }

      if (!form.email.trim()) {
        nextErrors.email = "Please enter your email address.";
      } else if (
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)
      ) {
        nextErrors.email = "Please enter a valid email address.";
      }

      if (!form.phone.trim()) {
        nextErrors.phone = "Please enter your phone number.";
      }

      if (!form.eventDate) {
        nextErrors.eventDate = "Please select an event date.";
      } else if (form.eventDate < minDate) {
        nextErrors.eventDate = "Please select a future date.";
      }

      if (!form.eventTime) {
        nextErrors.eventTime = "Please select an event time.";
      }

      if (!form.location.trim()) {
        nextErrors.location = "Please enter the event location.";
      }
    }

    setErrors(nextErrors);

    return Object.keys(nextErrors).length === 0;
  };

  const nextStep = () => {
    if (!validateStep()) return;

    setCurrentStep((previous) => Math.min(previous + 1, 4));

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const previousStep = () => {
    setCurrentStep((previous) => Math.max(previous - 1, 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const submitBooking = (event) => {
    event.preventDefault();

    if (!form.terms) {
      setErrors({
        terms: "Please accept the booking request terms.",
      });
      return;
    }

    const reference = `LS-${Date.now().toString().slice(-8)}`;

    setBookingReference(reference);

    // Demo only: no booking is saved or sent to a server.
    // Connect this function to your backend API later.

    setCurrentStep(5);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-[#111111] text-white">
      {/* HERO */}
      <section className="relative overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1519741497674-611481863552?w=2000')",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black via-black/85 to-black/45" />

        <div className="relative mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-28 lg:py-32">
          <div className="max-w-3xl">
            <span className="inline-flex rounded-full border border-amber-400/30 bg-amber-400/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.2em] text-amber-400">
              Let's create something beautiful
            </span>

            <h1 className="mt-6 text-4xl font-bold leading-tight sm:text-6xl">
              Your moments deserve to be
              <span className="block text-amber-400">
                remembered forever.
              </span>
            </h1>

            <p className="mt-6 max-w-2xl text-base leading-8 text-gray-300 sm:text-lg">
              From once-in-a-lifetime celebrations to everyday
              memories, let's create photographs you'll treasure
              for a lifetime.
            </p>

            <a
              href="#booking"
              className="mt-8 inline-flex items-center rounded-full bg-amber-400 px-7 py-4 text-sm font-bold text-black transition hover:bg-amber-300"
            >
              Start Your Booking <span className="ml-3">→</span>
            </a>
          </div>
        </div>
      </section>

      {/* BOOKING SECTION */}
      <section
        id="booking"
        className="mx-auto max-w-7xl scroll-mt-8 px-5 py-16 sm:px-8 lg:py-24"
      >
        {currentStep < 5 && (
          <>
            {/* PROGRESS */}
            <div className="mb-12">
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-amber-400">
                    Booking process
                  </p>
                  <h2 className="mt-2 text-2xl font-bold text-white">
                    Book your photography session
                  </h2>
                </div>
                <span className="text-sm font-semibold text-gray-400">
                  Step {currentStep} of 4
                </span>
              </div>

              <div className="mb-7 h-1.5 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-amber-400 transition-all duration-500"
                  style={{
                    width: `${(currentStep / 4) * 100}%`,
                  }}
                />
              </div>

              <div className="grid grid-cols-4 gap-2">
                {steps.map((step) => (
                  <div key={step.number} className="text-center">
                    <div
                      className={`mx-auto flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold transition ${
                        currentStep >= step.number
                          ? "bg-amber-400 text-black"
                          : "bg-[#252525] text-gray-500"
                      }`}
                    >
                      {currentStep > step.number ? "✓" : step.number}
                    </div>

                    <p
                      className={`mt-3 text-xs font-bold sm:text-sm ${
                        currentStep >= step.number
                          ? "text-white"
                          : "text-gray-500"
                      }`}
                    >
                      {step.title}
                    </p>
                    <p className="mt-1 hidden text-xs text-gray-500 sm:block">
                      {step.subtitle}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid items-start gap-8 lg:grid-cols-[1fr_350px]">
              {/* LEFT CONTENT */}
              <div className="min-w-0 rounded-2xl border border-white/10 bg-[#191919] p-5 sm:p-8">
                {/* STEP 1 */}
                {currentStep === 1 && (
                  <>
                    <SectionTitle
                      eyebrow="Step 01 — Photography experience"
                      title="What would you love us to capture?"
                      description="Choose the photography service that matches your occasion. We'll take care of the rest."
                    />

                    <div className="grid gap-4 sm:grid-cols-2">
                      {services.map((service) => (
                        <button
                          key={service.id}
                          type="button"
                          onClick={() => setSelectedService(service.id)}
                          className={`group overflow-hidden rounded-xl border text-left transition ${
                            selectedService === service.id
                              ? "border-amber-400 bg-amber-400/5"
                              : "border-white/10 bg-[#202020] hover:border-amber-400/50"
                          }`}
                        >
                          <div className="relative h-36 overflow-hidden">
                            <img
                              src={service.image}
                              alt={service.name}
                              className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
                            <span className="absolute bottom-3 left-4 text-2xl">
                              {service.icon}
                            </span>

                            {selectedService === service.id && (
                              <span className="absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-full bg-amber-400 text-sm font-bold text-black">
                                ✓
                              </span>
                            )}
                          </div>

                          <div className="p-4">
                            <h3 className="font-bold text-white">
                              {service.name}
                            </h3>
                            <p className="mt-2 text-xs leading-5 text-gray-400">
                              {service.description}
                            </p>
                          </div>
                        </button>
                      ))}
                    </div>

                    {errors.service && (
                      <p className="mt-4 text-sm text-red-400">
                        {errors.service}
                      </p>
                    )}
                  </>
                )}

                {/* STEP 2 */}
                {currentStep === 2 && (
                  <>
                    <SectionTitle
                      eyebrow="Step 02 — Photography package"
                      title="Find your perfect package."
                      description="Choose a package based on your event, preferred coverage, and memories you want to preserve."
                    />

                    <div className="grid gap-5 xl:grid-cols-3">
                      {packages.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setSelectedPackage(item.id)}
                          className={`relative flex flex-col rounded-2xl border p-5 text-left transition ${
                            selectedPackage === item.id
                              ? "border-amber-400 bg-amber-400/5"
                              : "border-white/10 bg-[#202020] hover:border-amber-400/50"
                          }`}
                        >
                          {item.popular && (
                            <span className="absolute -top-3 left-5 rounded-full bg-amber-400 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-black">
                              Most popular
                            </span>
                          )}

                          <h3 className="mt-2 text-lg font-bold text-white">
                            {item.name}
                          </h3>

                          <div className="my-5">
                            <span className="text-4xl font-bold text-amber-400">
                              ${item.price}
                            </span>
                            <span className="ml-1 text-xs text-gray-500">
                              / session
                            </span>
                          </div>

                          <div className="space-y-3 border-t border-white/10 pt-5 text-sm text-gray-300">
                            <p>◷ {item.duration}</p>
                            <p>▣ {item.photos}</p>
                            <p>◎ {item.photographers}</p>
                          </div>

                          <div className="my-5 space-y-3 border-t border-white/10 pt-5">
                            {item.features.map((feature) => (
                              <p
                                key={feature}
                                className="flex gap-2 text-xs leading-5 text-gray-400"
                              >
                                <span className="text-amber-400">✓</span>
                                {feature}
                              </p>
                            ))}
                          </div>

                          <span
                            className={`mt-auto block rounded-lg py-3 text-center text-sm font-bold ${
                              selectedPackage === item.id
                                ? "bg-amber-400 text-black"
                                : "bg-white/5 text-gray-300"
                            }`}
                          >
                            {selectedPackage === item.id
                              ? "Selected ✓"
                              : "Choose package"}
                          </span>
                        </button>
                      ))}
                    </div>

                    {errors.package && (
                      <p className="mt-4 text-sm text-red-400">
                        {errors.package}
                      </p>
                    )}

                    <p className="mt-6 rounded-xl border border-amber-400/20 bg-amber-400/5 p-4 text-xs leading-6 text-gray-400">
                      Need something special? We also offer
                      customized packages for weddings, large events,
                      and multi-day photography sessions.
                    </p>
                  </>
                )}

                {/* STEP 3 */}
                {currentStep === 3 && (
                  <>
                    <SectionTitle
                      eyebrow="Step 03 — Event information"
                      title="Tell us about your event."
                      description="Share a few details so our photography team can prepare the perfect experience."
                    />

                    <div className="space-y-6">
                      <div>
                        <h3 className="mb-4 font-semibold text-white">
                          Your contact information
                        </h3>

                        <div className="grid gap-4 sm:grid-cols-2">
                          <div>
                            <label className={labelClass}>
                              Full name *
                            </label>
                            <input
                              className={inputClass}
                              placeholder="Your full name"
                              value={form.name}
                              onChange={(e) =>
                                updateForm("name", e.target.value)
                              }
                            />
                            {errors.name && (
                              <p className="mt-1 text-xs text-red-400">
                                {errors.name}
                              </p>
                            )}
                          </div>

                          <div>
                            <label className={labelClass}>
                              Email address *
                            </label>
                            <input
                              type="email"
                              className={inputClass}
                              placeholder="you@example.com"
                              value={form.email}
                              onChange={(e) =>
                                updateForm("email", e.target.value)
                              }
                            />
                            {errors.email && (
                              <p className="mt-1 text-xs text-red-400">
                                {errors.email}
                              </p>
                            )}
                          </div>

                          <div>
                            <label className={labelClass}>
                              Phone / WhatsApp *
                            </label>
                            <input
                              type="tel"
                              className={inputClass}
                              placeholder="+977 9800000000"
                              value={form.phone}
                              onChange={(e) =>
                                updateForm("phone", e.target.value)
                              }
                            />
                            {errors.phone && (
                              <p className="mt-1 text-xs text-red-400">
                                {errors.phone}
                              </p>
                            )}
                          </div>

                          <div>
                            <label className={labelClass}>
                              Preferred contact method
                            </label>
                            <select
                              className={inputClass}
                              value={form.contactMethod}
                              onChange={(e) =>
                                updateForm("contactMethod", e.target.value)
                              }
                            >
                              <option>WhatsApp</option>
                              <option>Phone call</option>
                              <option>Email</option>
                            </select>
                          </div>
                        </div>
                      </div>

                      <div className="h-px bg-white/10" />

                      <div>
                        <h3 className="mb-4 font-semibold text-white">
                          Event details
                        </h3>

                        <div className="grid gap-4 sm:grid-cols-2">
                          <div>
                            <label className={labelClass}>
                              Event date *
                            </label>
                            <input
                              type="date"
                              min={minDate}
                              className={inputClass}
                              value={form.eventDate}
                              onChange={(e) =>
                                updateForm("eventDate", e.target.value)
                              }
                            />
                            {errors.eventDate && (
                              <p className="mt-1 text-xs text-red-400">
                                {errors.eventDate}
                              </p>
                            )}
                          </div>

                          <div>
                            <label className={labelClass}>
                              Preferred start time *
                            </label>
                            <input
                              type="time"
                              className={inputClass}
                              value={form.eventTime}
                              onChange={(e) =>
                                updateForm("eventTime", e.target.value)
                              }
                            />
                            {errors.eventTime && (
                              <p className="mt-1 text-xs text-red-400">
                                {errors.eventTime}
                              </p>
                            )}
                          </div>

                          <div>
                            <label className={labelClass}>
                              Event location *
                            </label>
                            <input
                              className={inputClass}
                              placeholder="Venue, city or address"
                              value={form.location}
                              onChange={(e) =>
                                updateForm("location", e.target.value)
                              }
                            />
                            {errors.location && (
                              <p className="mt-1 text-xs text-red-400">
                                {errors.location}
                              </p>
                            )}
                          </div>

                          <div>
                            <label className={labelClass}>
                              Event duration
                            </label>
                            <select
                              className={inputClass}
                              value={form.eventDuration}
                              onChange={(e) =>
                                updateForm("eventDuration", e.target.value)
                              }
                            >
                              <option value="">Select duration</option>
                              <option>1–2 hours</option>
                              <option>2–4 hours</option>
                              <option>4–6 hours</option>
                              <option>6–8 hours</option>
                              <option>Full day</option>
                              <option>Multiple days</option>
                            </select>
                          </div>

                          <div className="sm:col-span-2">
                            <label className={labelClass}>
                              Estimated number of guests
                            </label>
                            <input
                              type="number"
                              min="1"
                              className={inputClass}
                              placeholder="e.g. 100"
                              value={form.guests}
                              onChange={(e) =>
                                updateForm("guests", e.target.value)
                              }
                            />
                          </div>
                        </div>
                      </div>

                      <div>
                        <label className={labelClass}>
                          Additional requests
                        </label>
                        <textarea
                          rows={4}
                          className={inputClass}
                          placeholder="Tell us about your ideas, special moments, preferred photography style, or other requirements..."
                          value={form.message}
                          onChange={(e) =>
                            updateForm("message", e.target.value)
                          }
                        />
                      </div>
                    </div>
                  </>
                )}

                {/* STEP 4 */}
                {currentStep === 4 && (
                  <>
                    <SectionTitle
                      eyebrow="Step 04 — Final review"
                      title="Review your booking request."
                      description="Check your information carefully before sending your request to our team."
                    />

                    <div className="space-y-6">
                      <div className="rounded-xl border border-white/10 bg-[#202020] p-5">
                        <div className="flex items-center justify-between">
                          <h3 className="font-bold text-white">
                            Photography selection
                          </h3>
                          <button
                            type="button"
                            onClick={() => setCurrentStep(1)}
                            className="text-xs font-semibold text-amber-400 hover:text-amber-300"
                          >
                            Edit
                          </button>
                        </div>

                        <div className="mt-4 flex gap-4">
                          <img
                            src={selectedServiceData?.image}
                            alt={selectedServiceData?.name}
                            className="h-20 w-24 rounded-lg object-cover"
                          />
                          <div>
                            <p className="font-semibold text-white">
                              {selectedServiceData?.name}
                            </p>
                            <p className="mt-1 text-sm text-gray-400">
                              {selectedPackageData?.name} package
                            </p>
                            <p className="mt-1 text-sm font-bold text-amber-400">
                              ${selectedPackageData?.price}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="rounded-xl border border-white/10 bg-[#202020] p-5">
                        <div className="flex items-center justify-between">
                          <h3 className="font-bold text-white">
                            Client information
                          </h3>
                          <button
                            type="button"
                            onClick={() => setCurrentStep(3)}
                            className="text-xs font-semibold text-amber-400 hover:text-amber-300"
                          >
                            Edit
                          </button>
                        </div>

                        <div className="mt-4 grid gap-4 sm:grid-cols-2">
                          {[
                            ["Full name", form.name],
                            ["Email", form.email],
                            ["Phone", form.phone],
                            ["Contact method", form.contactMethod],
                          ].map(([label, value]) => (
                            <div key={label}>
                              <p className="text-xs text-gray-500">
                                {label}
                              </p>
                              <p className="mt-1 break-words text-sm text-white">
                                {value || "Not provided"}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="rounded-xl border border-white/10 bg-[#202020] p-5">
                        <h3 className="font-bold text-white">
                          Event information
                        </h3>

                        <div className="mt-4 grid gap-4 sm:grid-cols-2">
                          {[
                            ["Event date", form.eventDate],
                            ["Start time", form.eventTime],
                            ["Location", form.location],
                            ["Duration", form.eventDuration || "Not provided"],
                            ["Guests", form.guests || "Not provided"],
                          ].map(([label, value]) => (
                            <div key={label}>
                              <p className="text-xs text-gray-500">
                                {label}
                              </p>
                              <p className="mt-1 text-sm text-white">
                                {value}
                              </p>
                            </div>
                          ))}
                        </div>

                        {form.message && (
                          <div className="mt-4 border-t border-white/10 pt-4">
                            <p className="text-xs text-gray-500">
                              Additional requests
                            </p>
                            <p className="mt-2 whitespace-pre-wrap text-sm text-gray-300">
                              {form.message}
                            </p>
                          </div>
                        )}
                      </div>

                      <div className="rounded-xl border border-amber-400/20 bg-amber-400/5 p-5">
                        <div className="flex items-start gap-3">
                          <input
                            id="terms"
                            type="checkbox"
                            checked={form.terms}
                            onChange={(e) => {
                              updateForm("terms", e.target.checked);
                              setErrors((previous) => ({
                                ...previous,
                                terms: "",
                              }));
                            }}
                            className="mt-1 h-4 w-4 accent-amber-400"
                          />
                          <label
                            htmlFor="terms"
                            className="text-sm leading-6 text-gray-300"
                          >
                            I understand that this is a booking request
                            and my date is not confirmed until LensStudio
                            checks availability and contacts me.
                          </label>
                        </div>
                        {errors.terms && (
                          <p className="mt-2 text-xs text-red-400">
                            {errors.terms}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center justify-between border-t border-white/10 pt-5">
                        <span className="text-sm text-gray-400">
                          Estimated total
                        </span>
                        <span className="text-3xl font-bold text-amber-400">
                          ${selectedPackageData?.price}
                        </span>
                      </div>
                    </div>
                  </>
                )}

                {/* NAVIGATION */}
                <div className="mt-10 flex flex-col-reverse gap-3 border-t border-white/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
                  <button
                    type="button"
                    onClick={previousStep}
                    disabled={currentStep === 1}
                    className="rounded-full border border-white/15 px-6 py-3.5 text-sm font-semibold text-gray-300 transition hover:border-amber-400 hover:text-amber-400 disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    ← Previous
                  </button>

                  {currentStep < 4 ? (
                    <button
                      type="button"
                      onClick={nextStep}
                      className="rounded-full bg-amber-400 px-8 py-3.5 text-sm font-bold text-black transition hover:bg-amber-300"
                    >
                      Continue to next step →
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={submitBooking}
                      className="rounded-full bg-amber-400 px-8 py-3.5 text-sm font-bold text-black transition hover:bg-amber-300"
                    >
                      Send Booking Request →
                    </button>
                  )}
                </div>
              </div>

              {/* RIGHT SUMMARY */}
              <div className="space-y-5 lg:sticky lg:top-8">
                <BookingSummary
                  selectedService={selectedServiceData}
                  selectedPackage={selectedPackageData}
                  form={form}
                />

                <div className="rounded-2xl border border-white/10 bg-[#191919] p-5">
                  <h3 className="font-bold text-white">
                    Need some help?
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-gray-400">
                    Have questions about packages or custom photography
                    requirements? Talk to our team.
                  </p>
                  <Link
                    to="/contact"
                    className="mt-4 inline-flex text-sm font-semibold text-amber-400 hover:text-amber-300"
                  >
                    Contact our team →
                  </Link>
                </div>

                <div className="flex gap-3 rounded-xl border border-white/10 p-4">
                  <span className="text-xl">🔒</span>
                  <p className="text-xs leading-5 text-gray-400">
                    Your contact information is used to review and
                    respond to your photography booking request.
                  </p>
                </div>
              </div>
            </div>
          </>
        )}

        {/* SUCCESS SCREEN */}
        {currentStep === 5 && (
          <div className="mx-auto max-w-2xl rounded-3xl border border-white/10 bg-[#191919] px-6 py-14 text-center sm:px-12">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-amber-400/10 text-4xl text-amber-400">
              ✓
            </div>

            <p className="mt-8 text-xs font-bold uppercase tracking-[0.25em] text-amber-400">
              Request received
            </p>

            <h2 className="mt-3 text-3xl font-bold text-white sm:text-4xl">
              Your story starts here!
            </h2>

            <p className="mx-auto mt-5 max-w-lg leading-7 text-gray-400">
              Thank you for choosing LensStudio. We've completed
              this demo booking flow. In the live website, our team
              will review your request and contact you to discuss
              availability and the next steps.
            </p>

            <div className="mx-auto mt-8 max-w-sm rounded-xl border border-amber-400/20 bg-amber-400/5 p-5">
              <p className="text-xs text-gray-400">
                Demo booking reference
              </p>
              <p className="mt-2 text-xl font-bold tracking-wider text-amber-400">
                {bookingReference}
              </p>
              <p className="mt-3 text-xs text-gray-500">
                This reference is generated in your browser and
                is not saved on a server.
              </p>
            </div>

            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Link
                to="/"
                className="rounded-full bg-amber-400 px-7 py-3.5 text-sm font-bold text-black transition hover:bg-amber-300"
              >
                Back to home
              </Link>

              <button
                type="button"
                onClick={() => {
                  setCurrentStep(1);
                  setSelectedService(null);
                  setSelectedPackage(null);
                  setForm(initialForm);
                  setErrors({});
                  setBookingReference("");
                }}
                className="rounded-full border border-white/15 px-7 py-3.5 text-sm font-semibold text-white transition hover:border-amber-400 hover:text-amber-400"
              >
                Make another booking
              </button>
            </div>
          </div>
        )}
      </section>

      {/* FAQ */}
      <section className="border-t border-white/10 bg-[#171717]">
        <div className="mx-auto max-w-5xl px-5 py-16 sm:px-8 lg:py-20">
          <div className="mb-10 text-center">
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-amber-400">
              Frequently asked questions
            </p>
            <h2 className="mt-3 text-3xl font-bold text-white">
              Everything you need to know.
            </h2>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {[
              [
                "How do I book a photography session?",
                "Choose a service, select your package, share your event details, and submit your request. Our team will contact you.",
              ],
              [
                "Is my booking confirmed immediately?",
                "No. Your request is confirmed only after our team checks availability and sends you a confirmation.",
              ],
              [
                "Do I need to pay an advance?",
                "An advance payment may be required to secure your booking. Our team will share the payment details after approval.",
              ],
              [
                "Can I customize a package?",
                "Absolutely! Contact us for additional coverage, albums, prints, multiple photographers, or special requirements.",
              ],
              [
                "Can I change my event date?",
                "You can request a date change. Rescheduling depends on availability and the agreed booking terms.",
              ],
              [
                "When will I receive my photographs?",
                "Delivery times depend on your service and package. We will provide an estimated delivery schedule during confirmation.",
              ],
            ].map(([question, answer]) => (
              <details
                key={question}
                className="group rounded-xl border border-white/10 bg-[#202020] p-5"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-white">
                  {question}
                  <span className="text-xl text-amber-400 transition group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-4 text-sm leading-7 text-gray-400">
                  {answer}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="px-5 py-16 text-center sm:px-8">
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-amber-400">
          LensStudio Photography
        </p>
        <h2 className="mx-auto mt-4 max-w-2xl text-3xl font-bold text-white sm:text-4xl">
          Every photograph tells a story. Let's capture yours.
        </h2>
        <Link
          to="/gallery"
          className="mt-7 inline-flex rounded-full border border-amber-400 px-7 py-3.5 text-sm font-bold text-amber-400 transition hover:bg-amber-400 hover:text-black"
        >
          Explore our gallery →
        </Link>
      </section>
    </div>
  );
}

export default Booking;
