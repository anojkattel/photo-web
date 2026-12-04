import ApiService, { type ApiResponse } from "../utility/api.service.utility";
import type { ServiceItemModel, ServicesContent } from "../UIModel/ui.services.model";
import type { PaginatedResponse, PaginationQuery } from "../UIModel/ui.pagination";

export default function ServicesServices() {
  const api = ApiService();

  async function getServicesContent(): Promise<ServicesContent> {
    const result = await api.get<ApiResponse<ServicesContent>>("/Services/GetServicesContent");

    return result.data;
  }

  async function CreateUpdateServicesContent(formData: FormData): Promise<ServicesContent> {
    const result = await api.post<ApiResponse<ServicesContent>>(
      "/Services/CreateUpdateServicesContent",
      formData
    );

    return result.data;
  }
  async function GetServiceContentForWebpage(): Promise<ServicesContent> {
    const result = await api.get<ApiResponse<ServicesContent>>(
      "/Services/getServiceContentForWebpage"
    );
    return result.data;
  }

  async function GetServicePhotoPage(params: PaginationQuery) {
    const query = new URLSearchParams({
      page: String(params.page),
      pageSize: String(params.pageSize),
      search: params.search ?? "",
      IsRequestFromWeb: String(params.IsRequestFromWeb),
    });

    if (params.filters) {
      query.set("filters", JSON.stringify(params.filters));
    }

    const result = await api.get<PaginatedResponse<ServiceItemModel>>(
      `Services/getServiceItemsPage?${query.toString()}`
    );
    return result;
  }

  return {
    getServicesContent,
    CreateUpdateServicesContent,
    GetServiceContentForWebpage,
    GetServicePhotoPage,
  };
}
