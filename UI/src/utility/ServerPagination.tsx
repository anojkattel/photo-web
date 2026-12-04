import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";

import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, LoaderCircle } from "lucide-react";

export interface PaginationRequest<TFilters> {
  page: number;
  pageSize: number;
  search: string;
  filters: TFilters;
}

export interface PaginationResponse<TItem> {
  items: TItem[];
  totalItems: number;
  totalPages: number;
  page: number;
  pageSize: number;
}

export interface PaginationRenderProps<TItem, TFilters> {
  items: TItem[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
  search: string;
  setSearch: (value: string) => void;
  filters: TFilters;
  setFilters: (value: TFilters) => void;
  setPage: (value: number) => void;
  setPageSize: (value: number) => void;
  loading: boolean;
  error: string;
  refresh: () => void;
}

export type PaginationPosition = "top" | "bottom" | "both" | "hidden";

export interface PaginationFilterOption {
  label: string;
  value: string;
}

export interface PaginationFilterConfig<TFilters> {
  key: keyof TFilters;
  label: string;
  options: PaginationFilterOption[];
  placeholder?: string;
}

interface ServerPaginationProps<TItem, TFilters> {
  fetchPage: (params: PaginationRequest<TFilters>) => Promise<PaginationResponse<TItem>>;

  children: (pagination: PaginationRenderProps<TItem, TFilters>) => ReactNode;

  initialPage?: number;
  initialPageSize?: number;
  pageSizeOptions?: number[];
  initialSearch?: string;
  initialFilters: TFilters;

  showSearch?: boolean;
  showControls?: boolean;
  showResultInfo?: boolean;

  paginationPosition?: PaginationPosition;
  resultInfoPosition?: PaginationPosition;

  filtersConfig?: PaginationFilterConfig<TFilters>[];

  darkMode?: boolean;
  emptyMessage?: string;
}

export default function ServerPagination<TItem, TFilters>({
  fetchPage,
  children,
  initialPage = 1,
  initialPageSize = 10,
  pageSizeOptions = [5, 10, 20, 30, 40, 50],
  initialSearch = "",
  initialFilters,
  showSearch = true,
  showControls = true,
  showResultInfo = true,
  paginationPosition = "bottom",
  resultInfoPosition = "top",
  filtersConfig = [],
  darkMode = false,
  emptyMessage = "No records found.",
}: ServerPaginationProps<TItem, TFilters>) {
  const [items, setItems] = useState<TItem[]>([]);
  const [page, setPageState] = useState(initialPage);
  const [pageSize, setPageSizeState] = useState(initialPageSize);
  const [search, setSearchState] = useState(initialSearch);
  const [filters, setFiltersState] = useState<TFilters>(initialFilters);

  const [totalItems, setTotalItems] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const requestIdRef = useRef(0);

  const fetchData = useCallback(async () => {
    const requestId = ++requestIdRef.current;

    setLoading(true);
    setError("");

    try {
      const response = await fetchPage({
        page,
        pageSize,
        search,
        filters,
      });

      // Ignore older responses if a newer request has already started.
      if (requestId !== requestIdRef.current) return;

      setItems(response.items ?? []);
      setTotalItems(response.totalItems ?? 0);
      setTotalPages(response.totalPages ?? 0);
      setPageState(response.page ?? page);
      setPageSizeState(response.pageSize ?? pageSize);
    } catch (err) {
      if (requestId !== requestIdRef.current) return;

      setItems([]);
      setTotalItems(0);
      setTotalPages(0);
      setError(err instanceof Error ? err.message : "Unable to load records.");
    } finally {
      if (requestId === requestIdRef.current) {
        setLoading(false);
      }
    }
  }, [fetchPage, page, pageSize, search, filters]);

  useEffect(() => {
    void fetchData();
  }, [fetchData]);

  const setPage = useCallback((value: number) => {
    setPageState(Math.max(1, value));
  }, []);

  const setPageSize = useCallback((value: number) => {
    setPageSizeState(value);
    setPageState(1);
  }, []);

  const setSearch = useCallback((value: string) => {
    setSearchState(value);
    setPageState(1);
  }, []);

  const setFilters = useCallback((value: TFilters) => {
    setFiltersState(value);
    setPageState(1);
  }, []);

  const updateFilter = useCallback((key: keyof TFilters, value: string) => {
    setFiltersState(
      (currentFilters) =>
        ({
          ...(currentFilters as object),
          [key]: value,
        }) as TFilters
    );

    setPageState(1);
  }, []);

  const refresh = useCallback(() => {
    void fetchData();
  }, [fetchData]);

  const shouldRender = (position: PaginationPosition, target: "top" | "bottom") =>
    position === "both" || position === target;

  const surfaceClass = darkMode
    ? "border-white/10 bg-[#1C1C1C] text-white"
    : "border-[#EAE8E1] bg-white text-[#22231F]";

  const mutedClass = darkMode ? "text-white/60" : "text-[#77766F]";

  const inputClass = darkMode
    ? "border-white/10 bg-[#252525] text-white placeholder:text-white/40"
    : "border-[#EAE8E1] bg-[#FAFAF8] text-[#22231F] placeholder:text-[#99968D]";

  const buttonClass = darkMode
    ? "border-white/10 hover:bg-white/10 disabled:opacity-30"
    : "border-[#EAE8E1] hover:bg-[#F2F0E9] disabled:opacity-30";

  const renderResultInfo = () => {
    if (!showResultInfo) return null;

    const start = totalItems === 0 ? 0 : (page - 1) * pageSize + 1;

    const end = Math.min(page * pageSize, totalItems);

    return (
      <p className={`text-sm ${mutedClass}`}>
        Showing <span className="font-medium">{start}</span> to{" "}
        <span className="font-medium">{end}</span> of{" "}
        <span className="font-medium">{totalItems}</span> results
      </p>
    );
  };

  const renderPaginationControls = () => {
    if (!showControls) return null;

    const canGoPrevious = page > 1;
    const canGoNext = totalPages > 0 && page < totalPages;

    return (
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <label className={`text-sm ${mutedClass}`} htmlFor="pagination-page-size">
            Rows per page
          </label>

          <select
            id="pagination-page-size"
            value={pageSize}
            onChange={(event) => setPageSize(Number(event.target.value))}
            className={`rounded-lg border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-amber-400 ${inputClass}`}
          >
            {pageSizeOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <span className={`mr-2 text-sm ${mutedClass}`}>
            Page {totalPages === 0 ? 0 : page} of {totalPages}
          </span>

          <button
            type="button"
            aria-label="First page"
            disabled={!canGoPrevious || loading}
            onClick={() => setPage(1)}
            className={`rounded-lg border p-2 transition disabled:cursor-not-allowed ${buttonClass}`}
          >
            <ChevronsLeft size={18} />
          </button>

          <button
            type="button"
            aria-label="Previous page"
            disabled={!canGoPrevious || loading}
            onClick={() => setPage(page - 1)}
            className={`rounded-lg border p-2 transition disabled:cursor-not-allowed ${buttonClass}`}
          >
            <ChevronLeft size={18} />
          </button>

          <button
            type="button"
            aria-label="Next page"
            disabled={!canGoNext || loading}
            onClick={() => setPage(page + 1)}
            className={`rounded-lg border p-2 transition disabled:cursor-not-allowed ${buttonClass}`}
          >
            <ChevronRight size={18} />
          </button>

          <button
            type="button"
            aria-label="Last page"
            disabled={!canGoNext || loading}
            onClick={() => setPage(totalPages)}
            className={`rounded-lg border p-2 transition disabled:cursor-not-allowed ${buttonClass}`}
          >
            <ChevronsRight size={18} />
          </button>
        </div>
      </div>
    );
  };

  const renderToolbar = () => {
    if (!showSearch && filtersConfig.length === 0) {
      return renderResultInfo();
    }

    return (
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end">
        {showSearch && (
          <div className="w-full min-w-0 sm:min-w-[180px] sm:flex-1">
            <label
              htmlFor="pagination-search"
              className={`mb-1.5 block text-xs font-medium ${mutedClass}`}
            >
              Search
            </label>

            <input
              id="pagination-search"
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search..."
              aria-label="Search records"
              className={`w-full rounded-lg border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-amber-400 ${inputClass}`}
            />
          </div>
        )}

        {filtersConfig.map((filter) => (
          <div key={String(filter.key)} className="w-full sm:w-44 sm:flex-none">
            <label
              htmlFor={`pagination-filter-${String(filter.key)}`}
              className={`mb-1.5 block text-xs font-medium ${mutedClass}`}
            >
              {filter.label}
            </label>

            <select
              id={`pagination-filter-${String(filter.key)}`}
              value={String(filters[filter.key] ?? "")}
              onChange={(event) => updateFilter(filter.key, event.target.value)}
              aria-label={filter.label}
              className={`w-full rounded-lg border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-amber-400 ${inputClass}`}
            >
              <option value="">{filter.placeholder ?? `All ${filter.label}`}</option>

              {filter.options.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        ))}

        <div className="sm:ml-auto">{renderResultInfo()}</div>
      </div>
    );
  };

  const renderPagination = () => (
    <div className={`rounded-xl border p-4 ${surfaceClass}`}>{renderPaginationControls()}</div>
  );

  const paginationProps: PaginationRenderProps<TItem, TFilters> = {
    items,
    page,
    pageSize,
    totalItems,
    totalPages,
    search,
    setSearch,
    filters,
    setFilters,
    setPage,
    setPageSize,
    loading,
    error,
    refresh,
  };

  return (
    <div className="space-y-4">
      {shouldRender(resultInfoPosition, "top") && (
        <div className={`rounded-xl border p-4 ${surfaceClass}`}>{renderToolbar()}</div>
      )}

      {shouldRender(paginationPosition, "top") && renderPagination()}

      <div className="relative min-h-24">
        {loading && (
          <div
            className={`absolute inset-0 z-10 flex items-center justify-center rounded-xl ${
              darkMode ? "bg-black/20" : "bg-white/60"
            }`}
          >
            <div className="flex items-center gap-2 text-sm text-amber-500">
              <LoaderCircle className="animate-spin" size={20} />
              Loading...
            </div>
          </div>
        )}

        {error ? (
          <div
            role="alert"
            className="rounded-xl border border-red-500/20 bg-red-500/5 p-5 text-sm text-red-500"
          >
            <p>{error}</p>

            <button type="button" onClick={refresh} className="mt-2 font-medium underline">
              Try again
            </button>
          </div>
        ) : items.length === 0 && !loading ? (
          <div
            className={`rounded-xl border p-8 text-center text-sm ${surfaceClass} ${mutedClass}`}
          >
            {emptyMessage}
          </div>
        ) : (
          children(paginationProps)
        )}
      </div>

      {shouldRender(paginationPosition, "bottom") && renderPagination()}

      {shouldRender(resultInfoPosition, "bottom") && (
        <div className={`rounded-xl border p-4 ${surfaceClass}`}>{renderToolbar()}</div>
      )}
    </div>
  );
}
