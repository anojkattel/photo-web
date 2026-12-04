import type { PaginationFilterConfig } from "../utility/ServerPagination";

export interface FAQContent {
  id: number;
  question: string;
  answer: string;
  category: string;
  status: string;
  featured: boolean;
  order: number;
}

export const INITIAL_FAQ_CONTENT: FAQContent = {
  id: 0,
  question: "",
  answer: "",
  category: "",
  status: "",
  featured: false,
  order: 0,
};

export interface FAQErrorsModel {
  question?: string;
  answer?: string;
}

export type FAQStatusFilter = "All" | "Published" | "Draft";
export type FAQPaginationFilters = {
  category: string;
  status: FAQStatusFilter | "";
};

export const faqFilterConfig: PaginationFilterConfig<FAQPaginationFilters>[] = [
  {
    key: "category",
    label: "category",
    options: [],
  },
  {
    key: "status",
    label: "Status",
    options: [
      { label: "Published", value: "Published" },
      { label: "Draft", value: "Draft" },
    ],
  },
];
