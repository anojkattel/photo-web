import type { PaginationFilterConfig } from "../utility/ServerPagination";
import type { PaginatedResponse } from "./ui.pagination";

export interface GalleryItem {
  id: string;
  title: string;
  category: string;
  imageURL: string;
  description: string;
  featured: boolean;
  published: boolean;
  createdAt?: string;
}

export type GalleryStatusFilter = "All" | "Published" | "Draft";

export interface GalleryFooter {
  title: string;
  subTitle: string;
  descrption: string;
  buttonText: string;
  buttonLink: string;
}

/** Used by the admin page: all gallery items are a normal array. */
export interface GalleryContent {
  title: string;
  subTitle: string;
  description: string;
  photoGallerys: GalleryItem[];
  footer: GalleryFooter;
}

/** Used by the public gallery page when loading page content. */
export interface GalleryPageContent extends Omit<GalleryContent, "photoGallerys"> {
  photoGallerys: PaginatedResponse<GalleryItem>;
}

export const INITIAL_GALLERY_FORM: GalleryContent = {
  title: "",
  subTitle: "",
  description: "",
  photoGallerys: [],
  footer: {
    buttonLink: "",
    buttonText: "",
    descrption: "",
    subTitle: "",
    title: "",
  },
};

export interface GalleryItemWithImage extends GalleryItem {
  imageFile: File | null;
  previewURL: string;
}

export interface GalleryFilters {
  category: string;
}

export type GalleryPaginationFilters = {
  category: string;
  status: GalleryStatusFilter | "";
};

export const galleryFilterConfig: PaginationFilterConfig<GalleryPaginationFilters>[] = [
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
