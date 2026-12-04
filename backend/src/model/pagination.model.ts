export interface PaginationQuery {
  page?: number;
  pageSize?: number;
  search?: string;
  tab?: string;
  category?: string;
  filters?: string;
  IsRequestFromWeb: boolean;
}

export interface PaginatedResponse<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}

export interface PaginatedResponse<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}
export function createDefaultPaginationResponse<T>(): PaginatedResponse<T> {
  return {
    items: [],
    page: 0,
    pageSize: 0,
    totalItems: 0,
    totalPages: 0,
  };
}
export interface PaginationFilter {
  name: string;
  value: string | number | boolean | null;
}
