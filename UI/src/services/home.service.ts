import { Home, ImageIcon, BarChart3, Star, FileText, Monitor } from "lucide-react";
import type { TabModel } from "../UIModel/ui.common.model";
import ApiService, { type ApiResponse } from "../utility/api.service.utility";
import { HomeContent } from "../UIModel/ui.home.model";

export const TABS: TabModel[] = [
  { id: "header", title: "Header Banner", icon: ImageIcon },
  { id: "introduction", title: "Introduction", icon: Home },
  { id: "statistics", title: "Statistics", icon: BarChart3 },
  { id: "services", title: "Services Section", icon: Star },
  { id: "gallery", title: "Gallery Section", icon: ImageIcon },
  { id: "whyChooseUs", title: "Why Choose Us", icon: FileText },
  { id: "callToAction", title: "Call To Action", icon: Monitor },
];

function HomeService() {
  const api = ApiService();
  async function getHomeContent(): Promise<HomeContent> {
    const result = await api.get<ApiResponse<HomeContent>>("/Home/get");
    return result.data;
  }

  async function createUpdateHomeContent(content: FormData): Promise<HomeContent> {
    const result = await api.post<ApiResponse<HomeContent>>(
      "/Home/createUpdateHomeContent",
      content
    );
    return result.data;
  }

  return {
    getHomeContent,
    createUpdateHomeContent,
  };
}
export default HomeService;
