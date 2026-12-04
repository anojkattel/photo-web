import { useCallback, useMemo, useState } from "react";
import {
  type ServiceItemModel,
  type ServicePaginationFilters,
  type ServicesContent,
} from "../UIModel/ui.services.model";
import type { PageViewProps } from "./preview.page.model";
import { getImageURL } from "../utility/image.utility";
import { Link } from "react-router-dom";
import type { PaginationRequest, PaginationResponse } from "../utility/ServerPagination";
import ServicesServices from "../services/services.services";
import ServerPagination from "../utility/ServerPagination";

function ServicePageView(props: PageViewProps<ServicesContent>) {
  const servicesApi = useMemo(() => ServicesServices(), []);
  const [selectedService, setSelectedService] = useState<ServiceItemModel | null>(null);
  const serviceContent = props.content;
  const categories = [
    "All Category",
    ...new Set(props.content.services.map((item) => item.category)),
  ];
  // In preview mode, prevent links from navigating away from the admin page.
  const linkProps = props.preview
    ? {
        onClick: (event: React.MouseEvent<HTMLAnchorElement>) => event.preventDefault(),
      }
    : {};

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

  if (serviceContent) {
    return (
      <div className="min-h-screen bg-[#111111] text-white">
        {/* HERO */}
        <section className="relative flex min-h-[450px] items-center overflow-hidden">
          <img
            src={getImageURL(serviceContent?.header?.imageURL)}
            alt="Professional photography camera"
            className="absolute inset-0 h-full w-full object-cover"
          />

          <div className="absolute inset-0 bg-gradient-to-r from-black via-black/80 to-black/30" />

          <div className="relative mx-auto w-full max-w-7xl px-6 py-24">
            <p className="mb-4 text-sm font-bold uppercase tracking-[0.35em] text-amber-400">
              {serviceContent?.header?.eyebrow}
            </p>

            <h1 className="max-w-3xl text-5xl font-bold leading-tight md:text-7xl">
              {serviceContent?.header?.title}
            </h1>

            <p className="mt-6 max-w-xl text-base leading-8 text-gray-300 md:text-lg">
              {serviceContent?.header?.description}
            </p>

            <Link
              to={serviceContent?.header?.buttonLink}
              {...linkProps}
              className="mt-8 inline-flex rounded-full bg-amber-400 px-8 py-4 font-bold text-black transition hover:bg-amber-300"
            >
              {serviceContent?.header?.buttonText}
            </Link>
          </div>
        </section>

        {/* INTRO */}
        <section className="mx-auto max-w-7xl px-6 py-20 text-center">
          <p className="text-sm font-bold uppercase tracking-[0.3em] text-amber-400">
            {serviceContent?.introduction?.eyebrow}
          </p>

          <h2 className="mt-4 text-3xl font-bold md:text-5xl">
            {serviceContent?.introduction?.title}
          </h2>

          <p className="mx-auto mt-5 max-w-2xl leading-8 text-gray-400">
            {serviceContent?.introduction?.description}
          </p>
        </section>

        {/* SERVICE HIGHLIGHTS */}
        <section className="mx-auto grid max-w-7xl gap-5 px-6 pb-20 md:grid-cols-3">
          {serviceContent?.highlights?.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl border border-white/10 bg-[#1b1b1b] p-8 transition hover:border-amber-400/50"
            >
              <span className="text-3xl font-bold text-amber-400">{item.id}</span>
              <h3 className="mt-5 text-xl font-bold">{item.title}</h3>
              <p className="mt-3 text-sm leading-7 text-gray-400">{item.description}</p>
            </div>
          ))}
        </section>

        {/* SERVICES */}
        <section className="mx-auto max-w-7xl px-6 pb-24">
          <div className="mb-10 text-center">
            <p className="text-sm font-bold uppercase tracking-[0.3em] text-amber-400">
              Explore Our Services
            </p>
            <h2 className="mt-4 text-3xl font-bold md:text-5xl">
              Find Your Perfect <span className="text-amber-400">Service</span>
            </h2>
          </div>

          <ServerPagination<ServiceItemModel, ServicePaginationFilters>
            fetchPage={fetchServicePage}
            initialFilters={{ category: "All Category" }}
            showSearch
            showControls
            showResultInfo
            paginationPosition="both"
            resultInfoPosition="top"
            emptyMessage="No services found. Try another search or filter."
          >
            {({ items, filters, setFilters }) => (
              <div className="space-y-10">
                {/* Category filter buttons */}
                <div className="flex flex-wrap justify-center gap-3">
                  {categories.map((category) => {
                    const isActive = filters.category === category;

                    return (
                      <button
                        key={category}
                        type="button"
                        onClick={() =>
                          setFilters({
                            category,
                          })
                        }
                        className={`rounded-full px-6 py-3 text-sm font-semibold transition duration-300 ${
                          isActive
                            ? "bg-amber-600 text-white shadow-lg shadow-amber-200"
                            : "bg-gray-100 text-gray-600 hover:bg-amber-100 hover:text-amber-700"
                        }`}
                      >
                        {category}
                      </button>
                    );
                  })}
                </div>
                <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                  {items?.map((service) => (
                    <article
                      key={service.id}
                      className="group overflow-hidden rounded-2xl border border-white/10 bg-[#1b1b1b] transition duration-300 hover:-translate-y-2 hover:border-amber-400/50"
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedService(service)}
                        className="relative block h-64 w-full overflow-hidden text-left"
                        aria-label={`View ${service.title} details`}
                      >
                        <img
                          src={getImageURL(service.imageURL)}
                          alt={service.title}
                          loading="lazy"
                          className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
                        />

                        <div className="absolute inset-0 bg-black/10 transition group-hover:bg-black/30" />

                        <span className="absolute left-5 top-5 rounded-full bg-amber-400 px-4 py-2 text-xs font-bold uppercase tracking-wider text-black">
                          {service.category}
                        </span>

                        <span className="absolute bottom-5 right-5 flex h-11 w-11 items-center justify-center rounded-full bg-white text-xl text-black opacity-0 transition group-hover:opacity-100">
                          ↗
                        </span>
                      </button>

                      <div className="p-6">
                        <div className="flex items-center justify-between gap-3">
                          <h3 className="text-xl font-bold transition group-hover:text-amber-400">
                            {service.title}
                          </h3>
                        </div>

                        <p className="mt-4 min-h-[72px] text-sm leading-7 text-gray-400">
                          {service.shortDescription}
                        </p>

                        <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-5">
                          <div>
                            <p className="text-xs text-gray-500">Starting at</p>
                            <p className="mt-1 font-bold text-amber-400">{service.price}</p>
                          </div>

                          <button
                            type="button"
                            onClick={() => setSelectedService(service)}
                            className="rounded-full border border-amber-400 px-5 py-3 text-sm font-semibold text-amber-400 transition hover:bg-amber-400 hover:text-black"
                          >
                            Explore
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            )}
          </ServerPagination>

          {/* SERVICE GRID */}
        </section>

        {/* PROCESS */}
        <section className="border-y border-white/10 bg-[#1b1b1b] px-6 py-24">
          <div className="mx-auto max-w-7xl">
            <div className="text-center">
              <p className="text-sm font-bold uppercase tracking-[0.3em] text-amber-400">
                Simple & Easy
              </p>
              <h2 className="mt-4 text-3xl font-bold md:text-5xl">
                How Our Process <span className="text-amber-400">Works</span>
              </h2>
            </div>

            <div className="mt-16 grid gap-10 md:grid-cols-4">
              {serviceContent?.process?.map((step) => (
                <div key={step.id} className="text-center">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-amber-400 text-xl font-bold text-amber-400">
                    {step.id}
                  </div>
                  <h3 className="mt-6 text-xl font-bold">{step.title}</h3>
                  <p className="mt-3 text-sm leading-7 text-gray-400">{step.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* PRICING PACKAGES */}
        <section className="mx-auto max-w-7xl px-6 py-24">
          <div className="text-center">
            <p className="text-sm font-bold uppercase tracking-[0.3em] text-amber-400">
              Flexible Packages
            </p>

            <h2 className="mt-4 text-3xl font-bold md:text-5xl">
              Choose Your <span className="text-amber-400">Experience</span>
            </h2>

            <p className="mx-auto mt-5 max-w-xl leading-8 text-gray-400">
              Our sample packages offer different levels of photography coverage to suit your
              occasion and requirements.
            </p>
          </div>

          <div className="mt-14 grid gap-8 md:grid-cols-3">
            {serviceContent?.packages?.map((plan) => (
              <div
                key={plan.name}
                className={`relative rounded-3xl border p-8 ${
                  plan.popular ? "border-amber-400 bg-[#242019]" : "border-white/10 bg-[#1b1b1b]"
                }`}
              >
                {plan.popular && (
                  <span className="absolute -top-4 left-1/2 -translate-x-1/2 rounded-full bg-amber-400 px-5 py-2 text-xs font-bold uppercase text-black">
                    Most Popular
                  </span>
                )}

                <h3 className="text-2xl font-bold">{plan.name}</h3>
                <p className="mt-3 text-sm text-gray-400">{plan.description}</p>

                <div className="my-7">
                  <span className="text-4xl font-bold text-amber-400">{plan.price}</span>
                  <span className="ml-2 text-sm text-gray-500">/ starting price</span>
                </div>

                <div className="space-y-4 border-t border-white/10 pt-7">
                  {plan.features.map((feature) => (
                    <p key={feature} className="flex items-start gap-3 text-sm text-gray-300">
                      <span className="text-amber-400">✓</span>
                      {feature}
                    </p>
                  ))}
                </div>

                <Link
                  to="/contact"
                  {...linkProps}
                  className={`mt-9 block rounded-full px-6 py-4 text-center font-bold transition ${
                    plan.popular
                      ? "bg-amber-400 text-black hover:bg-amber-300"
                      : "border border-amber-400 text-amber-400 hover:bg-amber-400 hover:text-black"
                  }`}
                >
                  Choose Package
                </Link>
              </div>
            ))}
          </div>

          <p className="mt-8 text-center text-xs text-gray-500">
            Sample prices and packages for demonstration. Final quotations depend on event type,
            location, duration, and requirements.
          </p>
        </section>

        {/* CTA */}
        <section className="border-t border-white/10 bg-[#1b1b1b] px-6 py-24 text-center">
          <p className="text-sm font-bold uppercase tracking-[0.3em] text-amber-400">
            {serviceContent?.footer?.eyebrow}
          </p>

          <h2 className="mx-auto mt-5 max-w-3xl text-3xl font-bold leading-tight md:text-5xl">
            {serviceContent?.footer?.title}
          </h2>

          <p className="mx-auto mt-5 max-w-xl leading-8 text-gray-400">
            {serviceContent?.footer?.description}
          </p>

          <Link
            to={serviceContent?.footer?.buttonLink}
            {...linkProps}
            className="mt-8 inline-flex rounded-full bg-amber-400 px-9 py-4 font-bold text-black transition hover:bg-amber-300"
          >
            {serviceContent?.footer?.buttonText}
          </Link>
        </section>

        {/* SERVICE DETAILS MODAL */}
        {selectedService && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm"
            onClick={() => setSelectedService(null)}
            role="presentation"
          >
            <div
              className="relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-white/10 bg-[#1b1b1b]"
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-label={selectedService.title}
            >
              <button
                type="button"
                onClick={() => setSelectedService(null)}
                aria-label="Close service details"
                className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-black/80 text-2xl text-white hover:bg-amber-400 hover:text-black"
              >
                ×
              </button>

              <img
                src={getImageURL(selectedService.imageURL)}
                alt={selectedService.title}
                className="max-h-[400px] w-full object-cover"
              />

              <div className="p-7 md:p-10">
                <span className="text-xs font-bold uppercase tracking-widest text-amber-400">
                  {selectedService.category}
                </span>

                <h2 className="mt-3 text-3xl font-bold md:text-4xl">{selectedService.title}</h2>

                <p className="mt-4 leading-8 text-gray-400">{selectedService.description}</p>

                <div className="mt-7 grid gap-4 sm:grid-cols-2">
                  <div className="rounded-xl bg-[#252525] p-5">
                    <p className="text-sm text-gray-500">Starting Price</p>
                    <p className="mt-2 text-xl font-bold text-amber-400">{selectedService.price}</p>
                  </div>

                  <div className="rounded-xl bg-[#252525] p-5">
                    <p className="text-sm text-gray-500">Session Duration</p>
                    <p className="mt-2 text-xl font-bold">{selectedService.duration}</p>
                  </div>
                </div>

                <h3 className="mt-9 text-xl font-bold">What's Included?</h3>

                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  {selectedService.features.map((feature) => (
                    <p key={feature} className="flex items-start gap-3 text-sm text-gray-300">
                      <span className="text-amber-400">✓</span>
                      {feature}
                    </p>
                  ))}
                </div>

                <Link
                  to="/contact"
                  {...linkProps}
                  className="mt-9 inline-flex rounded-full bg-amber-400 px-8 py-4 font-bold text-black transition hover:bg-amber-300"
                >
                  Book This Service
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }
}
export default ServicePageView;
