import { Link } from "react-router-dom";
import type {
  EventContent,
  EventItemModel,
  EventPaginationFilters,
} from "../UIModel/ui.events.model";
import { getImageURL } from "../utility/image.utility";
import { useCallback, useEffect, useMemo, useState } from "react";
import ServerPagination, {
  type PaginationRequest,
  type PaginationResponse,
} from "../utility/ServerPagination";
import EventsServices from "../services/events.services";
import { CalendarDays } from "lucide-react";
import { formatDate } from "../services/ui.utility.services";

type EventPageViewProps = {
  eventContent: EventContent;
  preview?: boolean;
};

function EventPageView({ eventContent, preview = false }: EventPageViewProps) {
  const eventApi = useMemo(() => EventsServices(), []);
  const [selectedEvent, setSelectedEvent] = useState<EventItemModel | null>(null);
  const [categories, setCategories] = useState<string[] | null>(null);

  useEffect(() => {
    const uniqueCategories = [
      "All",
      ...new Set(eventContent.eventItems.map((item) => item.category)),
    ];

    setCategories(uniqueCategories);
  }, []);

  const fetchEventPage = useCallback(
    async ({
      page,
      pageSize,
      search,
      filters,
    }: PaginationRequest<EventPaginationFilters>): Promise<PaginationResponse<EventItemModel>> => {
      return await eventApi.GetEventSericesPage({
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

  return (
    <div className="bg-white text-gray-900">
      {/* Hero Section */}
      <section className="relative flex min-h-[430px] items-center overflow-hidden">
        <img
          src={getImageURL(eventContent?.header?.imageURL)}
          alt={eventContent?.header?.title}
          className="absolute inset-0 h-full w-full object-cover"
        />

        <div className="absolute inset-0 bg-gradient-to-r from-black via-black/75 to-black/30" />

        <div className="relative mx-auto w-full max-w-7xl px-6 py-24">
          <p className="mb-4 text-sm font-semibold uppercase tracking-[0.35em] text-amber-400">
            {eventContent?.header?.title}
          </p>

          <h1 className="max-w-3xl text-5xl font-bold leading-tight md:text-7xl">
            <span className="block text-amber-400">{eventContent?.header?.subTitle}</span>
          </h1>

          <p className="mt-6 max-w-xl text-base leading-8 text-gray-200 md:text-lg">
            {eventContent?.header?.description}
          </p>

          <Link
            to={eventContent?.header?.buttonLink}
            onClick={preview ? (event) => event.preventDefault() : undefined}
            className="mt-8 inline-flex rounded-full bg-amber-400 px-8 py-4 font-bold text-black transition hover:bg-amber-300"
          >
            {eventContent?.header?.buttonText}
          </Link>
        </div>
      </section>

      {/* Events Grid */}
      <section className="mx-auto max-w-7xl px-6 pb-24">
        <ServerPagination<EventItemModel, EventPaginationFilters>
          fetchPage={fetchEventPage}
          initialFilters={{ category: "All" }}
          showSearch
          showControls
          showResultInfo
          paginationPosition="both"
          resultInfoPosition="top"
          emptyMessage="No event found. Try another search or filter"
        >
          {({ items, filters, setFilters }) => (
            <div className="space-y-10">
              {/* Category filter buttons */}
              <div className="flex flex-wrap justify-center gap-3">
                {categories?.map((category) => {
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
                {items.map((event) => (
                  <article
                    key={event.id}
                    className="group overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition duration-300 hover:-translate-y-2 hover:border-amber-400/50 hover:shadow-xl"
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedEvent(event)}
                      className="relative block h-72 w-full overflow-hidden text-left"
                      aria-label={`View ${event.title} photo`}
                    >
                      <img
                        src={getImageURL(event.imageURL)}
                        alt={event.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
                      />

                      <div className="absolute inset-0 bg-black/10 transition group-hover:bg-black/30" />

                      <span className="absolute left-5 top-5 rounded-full bg-amber-400 px-4 py-2 text-xs font-bold uppercase tracking-wider text-black">
                        {event.category}
                      </span>

                      <span className="absolute bottom-5 right-5 flex h-11 w-11 items-center justify-center rounded-full bg-white/90 text-xl text-black opacity-0 transition group-hover:opacity-100">
                        ↗
                      </span>
                    </button>

                    <div className="p-6">
                      <p className="text-sm font-medium text-amber-600">
                        <CalendarDays size={16} className="text-amber-500" />
                        {formatDate(event.date)}
                      </p>

                      <h3 className="mt-3 text-xl font-bold text-gray-900 transition group-hover:text-amber-600">
                        {event.title}
                      </h3>

                      <p className="mt-2 text-sm text-gray-500">{event.venue}</p>

                      <p className="mt-4 line-clamp-3 text-sm leading-7 text-gray-600">
                        {event.description}
                      </p>

                      <button
                        type="button"
                        onClick={() => setSelectedEvent(event)}
                        className="mt-6 inline-flex items-center gap-2 font-semibold text-amber-600 transition hover:gap-4"
                      >
                        View Event <span>→</span>
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}
        </ServerPagination>
      </section>

      {/* Event Lightbox */}
      {selectedEvent && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm"
          onClick={() => setSelectedEvent(null)}
          role="presentation"
        >
          <div
            className="relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-gray-200 bg-white text-gray-900 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label={selectedEvent.title}
          >
            <button
              type="button"
              onClick={() => setSelectedEvent(null)}
              aria-label="Close event details"
              className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-black/70 text-2xl text-white transition hover:bg-amber-400 hover:text-black"
            >
              ×
            </button>

            <img
              src={getImageURL(selectedEvent.imageURL)}
              alt={selectedEvent.title}
              className="max-h-[55vh] w-full object-cover"
            />

            <div className="p-7 md:p-10">
              <span className="text-sm font-bold uppercase tracking-widest text-amber-600">
                {selectedEvent.category}
              </span>

              <h2 className="mt-3 text-3xl font-bold text-gray-900 md:text-4xl">
                {selectedEvent.title}
              </h2>

              <p className="mt-3 text-sm text-gray-500">
                <CalendarDays size={16} className="text-amber-500" />
                {formatDate(selectedEvent.date)} · {selectedEvent.venue}
              </p>

              <p className="mt-6 leading-8 text-gray-600">{selectedEvent.description}</p>

              <Link
                to={eventContent?.header?.buttonLink}
                onClick={preview ? (event) => event.preventDefault() : undefined}
                className="mt-7 inline-flex rounded-full bg-amber-400 px-7 py-3 font-bold text-black transition hover:bg-amber-300"
              >
                {eventContent?.header?.buttonText}
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* CTA Section */}
      <section className="border-t border-gray-100 bg-[#F7F6F2] px-6 py-24 text-center">
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-amber-600">
          {eventContent?.footer?.title}
        </p>

        <h2 className="mx-auto mt-5 max-w-3xl text-3xl font-bold leading-tight text-gray-900 md:text-5xl">
          {eventContent?.footer?.subTitle}
        </h2>

        <p className="mx-auto mt-5 max-w-xl leading-8 text-gray-600">
          {eventContent?.footer?.description}
        </p>

        <Link
          to={eventContent?.footer?.buttonLink}
          className="mt-8 inline-flex rounded-full bg-amber-400 px-9 py-4 font-bold text-black transition hover:bg-amber-300"
        >
          {eventContent?.footer?.buttonText}
        </Link>
      </section>
    </div>
  );
}

export default EventPageView;
