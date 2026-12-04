import type { GalleryContent, GalleryItem } from "../UIModel/ui.gallery.model";
import type { PaginationQuery } from "../UIModel/ui.pagination";
import ApiService, { type ApiResponse } from "../utility/api.service.utility";
import type { PaginationResponse } from "../utility/ServerPagination";

function GalleryServices() {
  const api = ApiService();
  async function getGalleryContent(): Promise<GalleryContent> {
    const result = await api.get<ApiResponse<GalleryContent>>("Gallery/getGalleryContent");
    return result.data;
  }

  async function createUpdateGalleryContent(content: FormData): Promise<GalleryContent> {
    const result = await api.post<ApiResponse<GalleryContent>>(
      "/Gallery/CreateUpdateGalleryContent",
      content
    );

    return result.data;
  }

  async function getGalleryContentForWebPage(): Promise<GalleryContent> {
    const result = await api.get<ApiResponse<GalleryContent>>(
      "Gallery/getGalleryContentForWebPage"
    );
    return result.data;
  }

  async function getGalleryPhotoPage(params: PaginationQuery) {
    const query = new URLSearchParams({
      page: String(params.page),
      pageSize: String(params.pageSize),
      search: params.search ?? "",
      category: params.category ?? "",
      IsRequestFromWeb: String(params.IsRequestFromWeb),
    });

    if (params.filters?.length) {
      query.set("filters", JSON.stringify(params.filters));
    }
    const result = await api.get<PaginationResponse<GalleryItem>>(
      `Gallery/getGalleryItemsPage?${query.toString()}`
    );

    return result;
  }

  return {
    getGalleryContent,
    createUpdateGalleryContent,
    getGalleryContentForWebPage,
    getGalleryPhotoPage,
  };
}
export default GalleryServices;
