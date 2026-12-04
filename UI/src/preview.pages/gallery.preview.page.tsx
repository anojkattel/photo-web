import { useCallback, useMemo, useState } from "react";
import type { GalleryContent, GalleryFilters, GalleryItem } from "../UIModel/ui.gallery.model";
import ServerPagination, { type PaginationRequest } from "../utility/ServerPagination";
import type { PageViewProps } from "./preview.page.model";
import type { PaginatedResponse } from "../UIModel/ui.pagination";
import GalleryServices from "../services/gallery.services";
import { getImageURL } from "../utility/image.utility";
import { Link } from "react-router-dom";

function GalleryPageView(props: PageViewProps<GalleryContent>) {
  const galleryServices = useMemo(() => GalleryServices(), []);
  const gallery = props.content;
  const [selectedImage, setSelectedImage] = useState<GalleryItem | null>(null);

  const categories = ["All", ...new Set(props.content.photoGallerys.map((item) => item.category))];
  // ServerPagination fetches only GalleryItem records for the requested page.
  const fetchGalleryPage = useCallback(
    async ({
      page,
      pageSize,
      search,
      filters,
    }: PaginationRequest<GalleryFilters>): Promise<PaginatedResponse<GalleryItem>> => {
      return await galleryServices.getGalleryPhotoPage({
        page,
        pageSize,
        search,
        filters: [...(filters.category ? [{ name: "category", value: filters.category }] : [])],
        IsRequestFromWeb: true,
      });
    },
    []
  );

  // In preview mode, prevent links from navigating away from the admin page.
  const linkProps = props.preview
    ? {
        onClick: (event: React.MouseEvent<HTMLAnchorElement>) => event.preventDefault(),
      }
    : {};

  return (
    <div className="bg-white text-gray-900">
      <section className="mx-auto max-w-7xl px-6 py-24">
        {/* Heading */}
        <div className="mb-12 text-center">
          <p className="font-bold uppercase tracking-widest text-amber-600">{gallery.title}</p>

          <h2 className="mt-4 text-4xl font-bold md:text-5xl">{gallery.subTitle}</h2>

          <p className="mx-auto mt-4 max-w-xl text-gray-500">{gallery.description}</p>
        </div>

        <ServerPagination<GalleryItem, GalleryFilters>
          fetchPage={fetchGalleryPage}
          initialFilters={{ category: "All" }}
          showSearch
          showControls
          showResultInfo
          paginationPosition="both"
          resultInfoPosition="top"
          emptyMessage="No service found. Try another search."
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

              {/* Paginated photos */}
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((item, index) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedImage(item)}
                    aria-label={`View ${item.title}`}
                    className={`group relative block w-full overflow-hidden rounded-2xl bg-gray-100 text-left ${
                      index % 3 === 0 ? "h-[420px]" : "h-[340px]"
                    }`}
                  >
                    <img
                      src={getImageURL(item.imageURL)}
                      alt={item.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
                    />

                    <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/80 via-black/10 to-transparent p-7 opacity-100 transition duration-300 md:opacity-0 md:group-hover:opacity-100">
                      <span className="mb-2 text-xs font-bold uppercase tracking-widest text-amber-400">
                        {item.category}
                      </span>

                      <div className="flex items-center justify-between gap-4">
                        <h3 className="text-xl font-bold text-white">{item.title}</h3>

                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-xl text-gray-900">
                          ↗
                        </span>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </ServerPagination>
      </section>

      {/* Lightbox */}
      {selectedImage && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 p-5"
          onClick={() => setSelectedImage(null)}
          role="dialog"
          aria-modal="true"
          aria-label={selectedImage.title}
        >
          <button
            type="button"
            onClick={() => setSelectedImage(null)}
            className="absolute right-6 top-6 flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-3xl text-white transition hover:bg-white/20"
            aria-label="Close image preview"
          >
            ×
          </button>

          <div className="w-full max-w-5xl" onClick={(event) => event.stopPropagation()}>
            <img
              src={getImageURL(selectedImage.imageURL)}
              alt={selectedImage.title}
              className="mx-auto max-h-[75vh] w-full rounded-xl object-contain"
            />

            <div className="mt-5 text-center">
              <p className="text-sm font-semibold uppercase tracking-widest text-amber-500">
                {selectedImage.category}
              </p>

              <h3 className="mt-2 text-2xl font-bold text-white">{selectedImage.title}</h3>
              <h2 className="mt-2 text-2xl font-bold text-emerald-400">
                {selectedImage.description}{" "}
              </h2>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <section className="bg-gray-950 px-6 py-24 text-center">
        <div className="mx-auto max-w-3xl">
          <p className="font-bold uppercase tracking-widest text-amber-500">
            {gallery.footer.title}
          </p>

          <h2 className="mt-5 text-4xl font-bold text-white md:text-5xl">
            {gallery.footer.subTitle}
          </h2>

          <p className="mt-6 leading-8 text-gray-400">{gallery.footer.descrption}</p>

          <Link
            to={gallery.footer.buttonLink}
            {...linkProps}
            className="mt-9 inline-block rounded-full bg-amber-600 px-9 py-4 font-bold text-white transition hover:bg-amber-700"
          >
            {gallery.footer.buttonText} →
          </Link>
        </div>
      </section>
    </div>
  );
}
export default GalleryPageView;
