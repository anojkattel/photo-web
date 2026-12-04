import type { LoginRequest, LoginResponse, AuthResponse } from "../../UIModel/admin.login";
import ApiService, { type ApiResponse } from "../../utility/api.service.utility";

export class AuthServices {
  private readonly apiService: ReturnType<typeof ApiService>;

  constructor() {
    this.apiService = ApiService();
  }

  async loginAdmin(email: string, password: string, rememberMe: boolean): Promise<LoginResponse> {
    const request: LoginRequest = { email: email, password: password, rememberMe: rememberMe };
    const response = await this.apiService.post<ApiResponse<LoginResponse>, LoginRequest>(
      "/auth/login",
      request
    );
    return response;
  }
  async getAdminUser(): Promise<AuthResponse> {
    try {
      const response = await this.apiService.get<AuthResponse>("/auth/me");
      return response;
    } catch {
      return { success: false, authenticated: false };
    }
  }

  async logOut(): Promise<void> {
    try {
      await this.apiService.post("/auth/logout");
    } finally {
      localStorage.clear();
    }
  }

  async isAdminAuthenticated(): Promise<boolean> {
    const result = await this.getAdminUser();
    return result.authenticated;
  }
}
