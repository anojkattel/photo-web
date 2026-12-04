import type { UtilityModel } from "../UIModel/ui.utility.model";
import ApiService, { type ApiResponse } from "../utility/api.service.utility";

function UtilityService() {
  const api = ApiService();
  async function GetUtilityData(): Promise<UtilityModel> {
    const result = await api.get<ApiResponse<UtilityModel>>("Utility/Get");
    return result.data;
  }

  return { GetUtilityData };
}
export default UtilityService;

export function formatDate(date: Date | string | null | undefined): string {
  if (!date) return "Date not set";

  const parsedDate = new Date(date);
  if (Number.isNaN(parsedDate.getTime())) return "Date not set";

  return parsedDate.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}
