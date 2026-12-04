// src/services/api.ts

const API_BASE_URL = "http://localhost:3000/";

// Standard API error structure returned by NestJS
export interface ApiErrorResponse {
  statusCode?: number;
  message?: string | string[];
  error?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

// Options accepted by API requests
interface ApiRequestOptions extends Omit<RequestInit, "body" | "method"> {
  body?: unknown;
}

function ApiService() {
  // Common request handler used by all HTTP methods
  async function request<T>(
    endpoint: string,
    method: string,
    options: ApiRequestOptions = {}
  ): Promise<T> {
    const url = `${API_BASE_URL.replace(/\/+$/, "")}/${endpoint.replace(/^\/+/, "")}`;

    const headers = new Headers(options.headers);

    let requestBody: BodyInit | undefined;

    if (options.body !== undefined && options.body !== null) {
      if (
        options.body instanceof FormData ||
        options.body instanceof Blob ||
        options.body instanceof URLSearchParams
      ) {
        requestBody = options.body;
      } else {
        headers.set("Content-Type", "application/json");
        requestBody = JSON.stringify(options.body);
      }
    }

    // Add authentication token later if your login API provides one.
    // const token = localStorage.getItem("accessToken");
    // if (token) headers.set("Authorization", `Bearer ${token}`);

    const response = await fetch(url, {
      ...options,
      method,
      headers,
      body: requestBody,
      credentials: "include",
    });

    // Handle responses without a body
    if (response.status === 204) {
      return undefined as T;
    }

    const contentType = response.headers.get("content-type");

    const result: unknown = contentType?.includes("application/json")
      ? await response.json()
      : await response.text();

    if (!response.ok) {
      const errorData = result as ApiErrorResponse;

      const message = Array.isArray(errorData?.message)
        ? errorData.message.join(", ")
        : errorData?.message || errorData?.error || `Request failed (${response.status})`;

      throw new Error(message);
    }

    return result as T;
  }

  // GET: Retrieve data
  async function get<T>(
    endpoint: string,
    options: Omit<ApiRequestOptions, "body"> = {}
  ): Promise<T> {
    return request<T>(endpoint, "GET", options);
  }

  // POST: Create data
  async function post<TResponse, TBody = unknown>(
    endpoint: string,
    body?: TBody,
    options: Omit<ApiRequestOptions, "body"> = {}
  ): Promise<TResponse> {
    return request<TResponse>(endpoint, "POST", {
      ...options,
      body,
    });
  }

  // PUT: Update data
  async function put<TResponse, TBody = unknown>(
    endpoint: string,
    body?: TBody,
    options: Omit<ApiRequestOptions, "body"> = {}
  ): Promise<TResponse> {
    return request<TResponse>(endpoint, "PUT", {
      ...options,
      body,
    });
  }

  // DELETE: Delete data
  async function deleteData<TResponse = void>(
    endpoint: string,
    body?: unknown,
    options: Omit<ApiRequestOptions, "body"> = {}
  ): Promise<TResponse> {
    return request<TResponse>(endpoint, "DELETE", {
      ...options,
      body,
    });
  }

  return {
    get,
    post,
    put,
    delete: deleteData,
  };
}

export default ApiService;
