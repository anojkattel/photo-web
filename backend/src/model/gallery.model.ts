/**
 * Gallery categories
 */
export const GALLERY_CATEGORIES = [
  'Wedding',
  'Portrait',
  'Nature',
  'Fashion',
  'Events',
  'Travel',
  'Product',
] as const;

export type GalleryCategory = (typeof GALLERY_CATEGORIES)[number];

/**
 * Gallery photograph model
 */
export interface GalleryItem {
  id: string;
  title: string;
  category: GalleryCategory;
  imageURL: string;
  description: string;
  featured: boolean;
  published: boolean;
  createdAt: string;
}

/**
 * Gallery filter model
 */
export type GalleryStatusFilter = 'All' | 'Published' | 'Draft';

// export interface GalleryFilters {
//   search: string;
//   category: "All" | GalleryCategory;
//   status: GalleryStatusFilter;
// }

/**
 * Gallery statistics model
 */
// export interface GalleryStats {
//   totalPhotos: number;
//   published: number;
//   featured: number;
//   drafts: number;
// }
export interface GalleryContent {
  title: string;
  subTitle: string;
  description: string;
  photoGallerys: GalleryItem[];
  footer: GalleryFooter;
}
export interface GalleryFooter {
  title: string;
  subTitle: string;
  descrption: string;
  buttonText: string;
  buttonLink: string;
}

/**
 * Initial gallery form data
 */
export const INITIAL_GALLERY_FORM: GalleryContent = {
  title: '',
  subTitle: '',
  description: '',
  photoGallerys: [],
  footer: {
    buttonLink: '',
    buttonText: '',
    descrption: '',
    subTitle: '',
    title: '',
  },
};

/**
 * Initial gallery filters
 */
// export const INITIAL_GALLERY_FILTERS: GalleryFilters = {
//   search: "",
//   category: "All",
//   status: "All",
// };
