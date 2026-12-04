import type { FAQContent } from "../UIModel/ui.faq.model";
import type { PaginationQuery } from "../UIModel/ui.pagination";
import ApiService from "../utility/api.service.utility";
import type { PaginationResponse } from "../utility/ServerPagination";

function FAQService() {
  const api = ApiService();

  //GetFAQ Content
  async function GetFAQContent(params: PaginationQuery): Promise<PaginationResponse<FAQContent>> {
    const query = new URLSearchParams({
      page: String(params.page),
      pageSize: String(params.pageSize),
      search: params.search ?? "",
      filters: JSON.stringify(params.filters),
      IsRequestFromWeb: String(params.IsRequestFromWeb),
    });

    const result = await api.get<PaginationResponse<FAQContent>>(
      `/FAQ/GetFAQContent?${query.toString()}`
    );
    return result;
  }

  //Save and update FAQ content

  async function saveAndUpdateFAQContent(content: FAQContent): Promise<FAQContent> {
    const result = await api.post<FAQContent, FAQContent>("FAQ/CreateUpdateFAQContent", content);
    return result;
  }

  //Delete faq content
  async function Delete(id: number) {
    await api.delete(`/FAQ/deleteFaq/${encodeURIComponent(id)}`);
  }

  return {
    GetFAQContent,
    saveAndUpdateFAQContent,
    Delete,
  };
}

export default FAQService;
