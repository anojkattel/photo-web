import { useCallback, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Star, BookOpen, ArrowUpRight } from "lucide-react";

import ServerPagination, {
  type PaginationRequest,
  type PaginationResponse,
} from "../../utility/ServerPagination";

import BooksService from "../../services/books.services";
import type { Book } from "../../UIModel/ui.books.model";

interface BookFilters {
  category: string;
}

const BooksPage = () => {
  const [categories, setCategories] = useState<string[]>([]);

  const bookServices = useMemo(() => BooksService(), []);

  const fetchBooks = useCallback(
    async (params: PaginationRequest<BookFilters>): Promise<PaginationResponse<Book>> => {
      const response = await bookServices.getBookContent({
        page: params.page,
        pageSize: params.pageSize,
        search: params.search,
        category: params.filters.category,
      });

      // Get unique categories from the API response.
      // This list is based on the current page, so ideally
      // fetch categories from a separate all-books/category endpoint.
      setCategories((previous) => {
        const uniqueCategories = [
          "All",
          ...new Set([
            ...previous.filter((item) => item !== "All"),
            ...response.items.map((item) => item.category),
          ]),
        ];

        return uniqueCategories;
      });

      return response;
    },
    [bookServices]
  );

  return (
    <div className="min-h-screen bg-[#FAFAF8] text-[#252525]">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-stone-200 bg-white">
        {/* Decorative Background */}
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-amber-100/60 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -left-20 h-72 w-72 rounded-full bg-orange-100/50 blur-3xl" />
      </section>

      {/* Books Section */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-10 lg:py-16">
        <ServerPagination<Book, BookFilters>
          fetchPage={fetchBooks}
          initialFilters={{ category: "" }}
          paginationPosition="both"
          resultInfoPosition="both"
          showSearch={true}
          showControls={true}
          showResultInfo={true}
          emptyMessage="No books found. Try a different search or category."
        >
          {({ items, filters, setFilters }) => (
            <div className="space-y-9">
              {/* Section Heading */}
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <span className="text-xs font-bold uppercase tracking-[0.18em] text-amber-600">
                    Find Your Next Read
                  </span>

                  <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#242424] sm:text-3xl">
                    Explore Books
                  </h2>

                  <p className="mt-2 text-sm text-stone-500">
                    Browse our collection by your favorite category.
                  </p>
                </div>

                <div className="hidden items-center gap-2 text-sm text-stone-400 sm:flex">
                  <BookOpen size={17} className="text-amber-600" />
                  <span>Curated for curious minds</span>
                </div>
              </div>

              {/* Category Filters */}
              <div className="border-b border-stone-200 pb-5">
                <div className="flex flex-wrap gap-2">
                  {categories.map((category) => {
                    const value = category === "All" ? "" : category;
                    const active = filters.category === value;

                    return (
                      <button
                        key={category}
                        onClick={() => setFilters({ ...filters, category: value })}
                        className={`rounded-full border px-4 py-2 text-sm font-medium transition-all duration-200 ${
                          active
                            ? "border-amber-500 bg-amber-500 text-white shadow-md shadow-amber-500/20"
                            : "border-stone-200 bg-white text-stone-600 hover:border-amber-400 hover:bg-amber-50 hover:text-amber-700"
                        }`}
                      >
                        {category}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Books Grid */}
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {items.map((book) => (
                  <Link
                    key={book.id}
                    to={`/books/${book.id}`}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-stone-200/80 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-amber-300 hover:shadow-xl hover:shadow-stone-900/5"
                  >
                    {/* Book Cover */}
                    <div className="relative flex h-72 items-center justify-center overflow-hidden bg-[#F3F0E9] p-5">
                      <img
                        src={book.imageUrl}
                        alt={book.title}
                        loading="lazy"
                        className="h-full max-w-full object-contain shadow-lg transition-transform duration-500 group-hover:scale-105"
                        onError={(e) => {
                          e.currentTarget.src =
                            "https://placehold.co/400x550/F3F0E9/98713A?text=Book+Cover";
                        }}
                      />

                      {/* Category Badge */}
                      <span className="absolute left-4 top-4 rounded-full border border-white/80 bg-white/95 px-3 py-1.5 text-[11px] font-bold tracking-wide text-amber-700 shadow-sm">
                        {book.category}
                      </span>

                      {/* Quick View Icon */}
                      <div className="absolute bottom-4 right-4 flex h-9 w-9 translate-y-2 items-center justify-center rounded-full bg-white text-amber-600 opacity-0 shadow-md transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                        <ArrowUpRight size={18} />
                      </div>
                    </div>

                    {/* Book Details */}
                    <div className="flex flex-1 flex-col p-5">
                      <div className="flex-1">
                        <h3 className="line-clamp-2 min-h-14 text-lg font-bold leading-7 text-[#292929] transition-colors group-hover:text-amber-700">
                          {book.title}
                        </h3>

                        <p className="mt-1 text-sm text-stone-500">by {book.author}</p>
                      </div>

                      {/* Rating and Price */}
                      <div className="mt-5 flex items-center justify-between border-t border-stone-100 pt-4">
                        <div className="flex items-center gap-1.5">
                          <Star size={16} fill="#F59E0B" className="text-amber-500" />
                          <span className="text-sm font-semibold text-stone-700">
                            {book.rating}
                          </span>
                          <span className="text-xs text-stone-400">/ 5</span>
                        </div>

                        <span className="text-lg font-bold text-amber-700">
                          ${book.price.toFixed(2)}
                        </span>
                      </div>

                      {/* View Details */}
                      <div className="mt-4 flex items-center justify-between rounded-xl bg-[#FAF8F3] px-4 py-3 transition-colors group-hover:bg-amber-50">
                        <span className="text-sm font-semibold text-stone-700 transition-colors group-hover:text-amber-700">
                          View Book Details
                        </span>

                        <ArrowUpRight
                          size={17}
                          className="text-stone-400 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-amber-600"
                        />
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </ServerPagination>
      </section>
    </div>
  );
};

export default BooksPage;
