import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  MessageCircle,
  ChevronDown,
  HelpCircle,
  Sparkles,
  ArrowRight,
  BookOpen,
} from "lucide-react";

import FAQService from "../../services/faq.services";
import { type FAQContent, type FAQPaginationFilters } from "../../UIModel/ui.faq.model";
import type { PaginationRequest, PaginationResponse } from "../../utility/ServerPagination";
import UtilityService from "../../services/ui.utility.services";
import ServerPagination from "../../utility/ServerPagination";

function FAQ() {
  const faqServices = useMemo(() => FAQService(), []);
  const utilityServices = useMemo(() => UtilityService(), []);

  const [openQuestion, setOpenQuestion] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState<string[]>([]);

  const fetchFAQContent = useCallback(
    async ({
      page,
      pageSize,
      search,
      filters,
    }: PaginationRequest<FAQPaginationFilters>): Promise<PaginationResponse<FAQContent>> => {
      return faqServices.GetFAQContent({
        page,
        pageSize,
        search,
        filters: [
          ...(filters.category && filters.category !== "All"
            ? [{ name: "category", value: filters.category }]
            : []),
          ...(filters.status && filters.status !== "All"
            ? [{ name: "status", value: filters.status }]
            : []),
        ],
        IsRequestFromWeb: false,
      });
    },
    [faqServices]
  );

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setLoading(true);
        const result = await utilityServices.GetUtilityData();

        const uniqueCategories = ["All", ...new Set(result.FAQCategories.map((item) => item))];

        setCategories(uniqueCategories);
      } catch (err) {
        console.error(err);
        setError("Unable to load FAQ page content. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, [utilityServices]);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-white">
        <div className="text-center">
          <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-amber-500 border-t-transparent" />
          <p className="mt-4 text-sm font-medium text-gray-500">
            Loading frequently asked questions...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-white px-6">
        <div className="max-w-md rounded-2xl border border-red-100 bg-red-50 p-8 text-center">
          <HelpCircle className="mx-auto h-10 w-10 text-red-500" />
          <p className="mt-4 font-semibold text-red-700">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="overflow-hidden bg-white text-gray-900">
      {/* FAQ CONTENT */}
      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-24">
        <div className="w-full">
          <div className="mb-10 text-center">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-amber-600">
              Find your answer
            </p>
            <h2 className="mt-3 text-2xl font-bold text-gray-900 sm:text-3xl">
              How can we help you?
            </h2>
            <p className="mt-3 text-sm text-gray-500">
              Browse topics or search through our frequently asked questions.
            </p>
          </div>

          <ServerPagination<FAQContent, FAQPaginationFilters>
            fetchPage={fetchFAQContent}
            initialFilters={{ category: "All", status: "All" }}
            showSearch
            showControls
            showResultInfo
            paginationPosition="both"
            resultInfoPosition="top"
            emptyMessage="No questions found. Try another search or category."
          >
            {({ items, filters, setFilters }) => (
              <div className="space-y-8">
                {/* CATEGORY FILTERS */}
                <div className="rounded-2xl border border-gray-100 bg-[#fafafa] p-4 sm:p-5">
                  <div className="mb-4 flex items-center gap-2">
                    <span className="h-5 w-1 rounded-full bg-amber-500" />
                    <h3 className="text-sm font-bold text-gray-800">Browse by category</h3>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {categories.map((category) => {
                      const isActive = filters.category === category;

                      return (
                        <button
                          key={category}
                          type="button"
                          onClick={() => {
                            setFilters({
                              category,
                              status: "All",
                            });
                            setOpenQuestion(null);
                          }}
                          className={`rounded-full border px-4 py-2.5 text-xs font-semibold transition-all duration-200 sm:text-sm ${
                            isActive
                              ? "border-amber-500 bg-amber-500 text-white shadow-md shadow-amber-200/60"
                              : "border-gray-200 bg-white text-gray-600 hover:border-amber-300 hover:bg-amber-50 hover:text-amber-700"
                          }`}
                        >
                          {category}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* QUESTION LIST */}
                <div className="space-y-3">
                  <div className="mb-5 flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-bold text-gray-900">Questions & Answers</h3>
                      <p className="mt-1 text-xs text-gray-500">
                        Select a question to read the answer.
                      </p>
                    </div>

                    <div className="hidden items-center gap-2 rounded-full bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-700 sm:flex">
                      <MessageCircle size={14} />
                      Helpful information
                    </div>
                  </div>

                  {items?.map((item, index) => {
                    const isOpen = openQuestion === item.id;

                    return (
                      <div
                        key={item.id}
                        className={`group overflow-hidden rounded-2xl border transition-all duration-300 ${
                          isOpen
                            ? "border-amber-300 bg-white shadow-lg shadow-amber-100/60"
                            : "border-gray-200 bg-white hover:border-amber-200 hover:shadow-md hover:shadow-gray-100"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setOpenQuestion(isOpen ? null : item.id)}
                          aria-expanded={isOpen}
                          className="flex w-full items-center gap-4 px-4 py-5 text-left sm:px-6 sm:py-6"
                        >
                          <span
                            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-bold transition-colors ${
                              isOpen
                                ? "bg-amber-500 text-white"
                                : "bg-amber-50 text-amber-700 group-hover:bg-amber-100"
                            }`}
                          >
                            {String(index + 1).padStart(2, "0")}
                          </span>

                          <span className="min-w-0 flex-1">
                            <span
                              className={`block text-sm font-semibold leading-6 transition-colors sm:text-base ${
                                isOpen
                                  ? "text-amber-700"
                                  : "text-gray-800 group-hover:text-amber-700"
                              }`}
                            >
                              {item.question}
                            </span>

                            <span className="mt-1.5 block text-[11px] font-medium text-gray-400">
                              {item.category}
                            </span>
                          </span>

                          <span
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-all duration-300 ${
                              isOpen
                                ? "rotate-180 bg-amber-500 text-white"
                                : "bg-gray-100 text-gray-500 group-hover:bg-amber-100 group-hover:text-amber-700"
                            }`}
                          >
                            <ChevronDown size={18} />
                          </span>
                        </button>

                        <div
                          className={`grid transition-all duration-300 ease-in-out ${
                            isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                          }`}
                        >
                          <div className="overflow-hidden">
                            <div className="mx-5 border-t border-dashed border-amber-200 sm:mx-6" />

                            <div className="px-5 pb-6 pt-4 sm:px-6 sm:pb-7">
                              <div className="flex gap-3 sm:gap-4">
                                <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
                                  <MessageCircle size={15} />
                                </div>

                                <p className="text-sm leading-7 text-gray-600 sm:text-[15px]">
                                  {item.answer}
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </ServerPagination>
        </div>
      </section>

      {/* CONTACT CTA */}
      <section className="border-t border-gray-100 bg-[#fafafa]">
        <div className="mx-auto max-w-5xl px-5 py-16 text-center sm:px-8 lg:py-20">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
            <MessageCircle size={29} />
          </div>

          <p className="mt-6 text-xs font-bold uppercase tracking-[0.22em] text-amber-600">
            We're here for you
          </p>

          <h2 className="mt-3 text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
            Still have questions?
          </h2>

          <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-gray-500">
            Every photography story is unique. Tell us what you need, and our team will be happy to
            help you create something memorable.
          </p>

          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              to="/contact"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-amber-500 px-8 py-4 text-sm font-bold text-white shadow-lg shadow-amber-200 transition hover:-translate-y-0.5 hover:bg-amber-600"
            >
              Contact our team
              <ArrowRight size={17} />
            </Link>

            <Link
              to="/booking"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-gray-300 bg-white px-8 py-4 text-sm font-bold text-gray-700 transition hover:border-amber-400 hover:text-amber-700"
            >
              Book a photography session
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

export default FAQ;
