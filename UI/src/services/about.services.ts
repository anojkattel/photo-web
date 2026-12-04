import { BarChart3, Camera, FileText, Lightbulb, Target } from "lucide-react";
import type { AboutPageContent, AboutContentPublic } from "../UIModel/ui.about.model";
import ApiService, { type ApiResponse } from "../utility/api.service.utility";
import type { TabModel } from "../UIModel/ui.common.model";

export const STORAGE_KEY = "lensstudio_about_content";
export const TABS: TabModel[] = [
  { id: "general", title: "General", icon: FileText },
  { id: "story", title: "Our Story", icon: Camera },
  { id: "stats", title: "Statistics", icon: BarChart3 },
  { id: "mission", title: "Mission & Vision", icon: Target },
  { id: "values", title: "Our Values", icon: Lightbulb },
];

function ManageAboutServices() {
  const api = ApiService();

  // GET About content
  async function getAboutContent(): Promise<AboutPageContent> {
    const response = await api.get<ApiResponse<AboutPageContent>>("/about/get");
    return response.data;
  }

  // CREATE About content
  async function createAboutContent(content: FormData): Promise<AboutPageContent> {
    const response = await api.post<ApiResponse<AboutPageContent>, FormData>(
      "/about/createAboutContent",
      content
    );

    return response.data;
  }

  // UPDATE About content
  async function updateAboutContent(content: FormData): Promise<AboutPageContent> {
    const response = await api.put<ApiResponse<AboutPageContent>, FormData>(
      "/about/updateAboutContent",
      content
    );

    return response.data;
  }
  //get about content for web page
  async function getAboutContentForPage(): Promise<AboutContentPublic> {
    const result = await api.get<ApiResponse<AboutContentPublic>>(
      "/about/getAboutContentForWebPage"
    );
    return result.data;
  }

  return {
    getAboutContent,
    createAboutContent,
    updateAboutContent,
    getAboutContentForPage,
  };
}

export default ManageAboutServices;
