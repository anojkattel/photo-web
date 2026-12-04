// ================================
// INTERFACES
// ================================

export interface LoginRequest {
  password: string;
  email: string;
  rememberMe: boolean;
}
export interface Admin {
  id: string;
  name: string;
  email: string;
  role: string;
}
export interface LoginResponse {
  success: boolean;
  message: string;
  admin?: Admin;
}

export interface AuthResponse {
  success: boolean;
  authenticated: boolean;
  admin?: Admin;
}

interface ApiErrorResponse {
  message?: string | string[];
}

interface AuthRequestOptions {
  method?: string;
  headers?: Record<string, string>;
  body?: string;
}

export interface LogoutResponse {
  success: boolean;
  message: string;
}
