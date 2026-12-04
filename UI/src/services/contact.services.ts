import type { ContactContent } from "../UIModel/ui.contact.model";
import ApiService, { type ApiResponse } from "../utility/api.service.utility";

export default function ContactServices() {
  const api = ApiService();

  async function getContactContent(): Promise<ContactContent> {
    const result = await api.get<ApiResponse<ContactContent>>("/contact/getContactContent");
    return result.data;
  }

  async function createUpdateContactService(content: ContactContent): Promise<ContactContent> {
    const result = await api.post<ApiResponse<ContactContent>>(
      "/contact/createUpdateContactService",
      content
    );

    return result.data;
  }
  return {
    getContactContent,
    createUpdateContactService,
  };
}
