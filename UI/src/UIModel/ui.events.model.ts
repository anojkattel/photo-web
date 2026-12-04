import type { PaginationFilterConfig } from "../utility/ServerPagination";

export interface EventItemModel {
  id: string;
  title: string;
  category: string;
  time: string;
  date: Date;
  venue: string;
  imageURL: string;
  description: string;
  status: string;
  featured: boolean;
}

export interface CommonDetail {
  title: string;
  subTitle: string;
  imageURL: string;
  description: string;
  buttonLink: string;
  buttonText: string;
}

export interface EventContent {
  header: CommonDetail;
  eventItems: EventItemModel[];
  footer: CommonDetail;
}

export const INITIAL_EVENTS: EventContent = {
  eventItems: [],
  footer: {
    buttonLink: "",
    buttonText: "",
    description: "",
    subTitle: "",
    title: "",
    imageURL: "",
  },
  header: {
    buttonLink: "",
    buttonText: "",
    description: "",
    subTitle: "",
    title: "",
    imageURL: "",
  },
};

export interface EventItemsWIthImage extends EventItemModel {
  imageFile: File | null;
  previewURL: string;
}
export type EventStatusFilter = "All" | "Published" | "Draft";

export type EventPaginationFilters = {
  category: string;
  status?: EventStatusFilter | "";
};

export const eventFilterConfig: PaginationFilterConfig<EventPaginationFilters>[] = [
  {
    key: "category",
    label: "Category",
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
