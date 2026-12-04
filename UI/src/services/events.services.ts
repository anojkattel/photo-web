import { type EventItemModel, type EventContent } from "../UIModel/ui.events.model";
import type { PaginationQuery } from "../UIModel/ui.pagination";
import ApiService, { type ApiResponse } from "../utility/api.service.utility";
import type { PaginationResponse } from "../utility/ServerPagination";

function EventsServices() {
  const api = ApiService();
  async function getEventsContent(): Promise<EventContent> {
    const result = await api.get<ApiResponse<EventContent>>("/Events/getEventsContent");
    return result.data;
  }

  async function CreateUpdateEventsContent(content: FormData): Promise<EventContent> {
    const result = await api.post<ApiResponse<EventContent>, FormData>(
      "/Events/CreateUpdateEventsContent",
      content
    );
    return result.data;
  }

  async function GetEventSericesPage(params: PaginationQuery) {
    const query = new URLSearchParams({
      page: String(params.page),
      pageSize: String(params.pageSize),
      search: params.search ?? "",
      filters: JSON.stringify(params.filters),
      IsRequestFromWeb: String(params.IsRequestFromWeb),
    });
    const result = await api.get<PaginationResponse<EventItemModel>>(
      `Events/getEventSericesPage?${query.toString()}`
    );
    return result;
  }

  return {
    getEventsContent,
    CreateUpdateEventsContent,
    GetEventSericesPage,
  };
}
export default EventsServices;
