export interface PaginationQuery {
  page?: number;
  pageSize?: number;
  search?: string;
  tab?: string;
  category?: string;
  IsRequestFromWeb: boolean;
  filters?: PaginationFilter[];
}
export interface PaginationFilter {
  name: string;
  value: string | number | boolean | null;
}
export interface PaginatedResponse<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}
