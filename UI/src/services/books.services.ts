import type { Book } from "../UIModel/ui.books.model";
import type { PaginatedResponse, PaginationQuery } from "../UIModel/ui.pagination";
import ApiService from "../utility/api.service.utility";

function BooksService() {
  const api = ApiService();

  // GET About content
  async function getBookContent(params: PaginationQuery) {
    const query = new URLSearchParams({
      page: String(params.page),
      pageSize: String(params.pageSize),
      search: params.search ?? "",
      category: params.category ?? "",
    });
    const response = await api.get<PaginatedResponse<Book>>(`/books?${query}`);
    return response;
  }

  async function getById(id: string) {
    return api.get(`/books/${encodeURIComponent(id)}`);
  }

  return {
    getBookContent,
    getById,
  };
}

export default BooksService;
