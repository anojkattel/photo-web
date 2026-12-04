import { getImageURL } from '../common/upload/image-upload-config.js';
import { GalleryContent, GalleryItem } from '../model/gallery.model.js';
import {
  createDefaultPaginationResponse,
  PaginatedResponse,
  PaginationFilter,
  PaginationQuery,
} from '../model/pagination.model.js';
import FileService from './file.servcice.js';
import { BadRequestException, NotFoundException, Query } from '@nestjs/common';

function GalleryServices() {
  const file = FileService<GalleryContent>('gallery');

  // --------------------------------------------------
  // GET PUBLIC GALLERY CONTENT FOR WEBPAGE
  // --------------------------------------------------

  async function getGalleryContent(): Promise<GalleryContent | null> {
    return await file.readFile();
  }

  // --------------------------------------------------
  // Find uploaded image and resolve its public URL.
  // --------------------------------------------------

  function resolveGalleryImageURL(
    item: GalleryItem,
    previousItems: GalleryItem[],
    files?: Express.Multer.File[],
  ): string {
    const uploadedFile = files?.find(
      (uploaded) => uploaded.fieldname === item.id,
    );

    const previousItem = previousItems.find(
      (previous) => previous.id === item.id,
    );

    const currentImageURL = item.imageURL || previousItem?.imageURL || '';

    return getImageURL('gallery')(
      uploadedFile ? [uploadedFile] : undefined,
      currentImageURL,
    );
  }

  // --------------------------------------------------
  // Update image URLs for all gallery items.
  // --------------------------------------------------

  function updateGalleryImages(
    items: GalleryItem[],
    previousItems: GalleryItem[],
    files?: Express.Multer.File[],
  ): GalleryItem[] {
    return items.map((item) => ({
      ...item,
      imageURL: resolveGalleryImageURL(item, previousItems, files),
    }));
  }
  // --------------------------------------------------
  // Merge existing gallery content with updated content.
  // --------------------------------------------------
  function mergeGalleryContent(
    existing: GalleryContent | null,
    updated: GalleryContent,
    updatedItems: GalleryItem[],
  ): GalleryContent {
    return {
      ...(existing ?? {}),
      ...updated,
      photoGallerys: updatedItems,
    };
  }

  // --------------------------------------------------
  // CREATE OR UPDATE GALLERY CONTENT
  // --------------------------------------------------

  async function createUpdateGalleryContent(
    content: GalleryContent,
    Files?: Express.Multer.File[],
  ): Promise<GalleryContent> {
    if (!content || !Array.isArray(content.photoGallerys)) {
      throw new BadRequestException('Invalid gallery content.');
    }

    // 1. Get existing gallery content.
    const existingGalleryContent = await file.readFile();

    // 2. Get previous gallery photographs.
    const previousItems = existingGalleryContent?.photoGallerys ?? [];

    // 3. Resolve uploaded image URLs.
    const updatedItems = updateGalleryImages(
      content.photoGallerys,
      previousItems,
      Files,
    );

    // 4. Merge old and new gallery content.
    const updatedContent = mergeGalleryContent(
      existingGalleryContent,
      content,
      updatedItems,
    );

    // 5. Save updated gallery content.
    await file.writeFile(updatedContent);
    return content;
  }

  // --------------------------------------------------
  // GET PUBLIC GALLERY CONTENT FOR WEBPAGE
  // --------------------------------------------------

  async function getGalleryContentForWebPage(): Promise<GalleryContent> {
    const result = await file.readFile();
    if (result === null) {
      throw new NotFoundException('Gallery content not found');
    }
    const publicGallery = result.photoGallerys.filter(
      (item) => item.published === true,
    );
    result.photoGallerys = publicGallery;
    // the filter need to set to get fields those only used for public UI
    return result;
  }

  async function getGalleryItemsPage(
    query: PaginationQuery,
  ): Promise<PaginatedResponse<GalleryItem>> {
    const galleryContent = await file.readFile();

    if (!galleryContent) {
      return createDefaultPaginationResponse<GalleryItem>();
    }
    query.IsRequestFromWeb =
      String(query.IsRequestFromWeb).toLowerCase() === 'true';

    const page = Math.max(1, Number(query.page) || 1);
    const pageSize = Math.min(100, Math.max(1, Number(query.pageSize) || 12));
    const search = String(query.search ?? '')
      .trim()
      .toLowerCase();

    const filters = query.filters ? JSON.parse(query.filters ?? '') : [];

    const filtered = galleryContent.photoGallerys.filter((item) => {
      const matchesPublication =
        !query.IsRequestFromWeb || item.published === true;

      const matchesSearch =
        !search ||
        [item.title, item.createdAt, item.category, item.description].some(
          (value) =>
            String(value ?? '')
              .toLowerCase()
              .includes(search),
        );

      if (!matchesSearch || !matchesPublication) return false;

      // All active filters must match the current item.
      return filters.every((filter: PaginationFilter) => {
        const name = String(filter.name ?? '')
          .trim()
          .toLowerCase();
        const value = String(filter.value ?? '')
          .trim()
          .toLowerCase();

        // Ignore empty filter values.
        if (!value) return true;

        switch (name) {
          case 'category':
            // "all" means no category restriction.
            if (value === 'all') return true;

            return (
              String(item.category ?? '')
                .trim()
                .toLowerCase() === value
            );

          case 'status':
            if (value === 'published') return item.published === true;
            if (value === 'draft') return item.published === false;

            return true;

          case 'featured':
          case 'feature':
            if (value === 'true') return item.featured === true;
            if (value === 'false') return item.featured === false;

            return true;

          default:
            // Ignore unknown filters.
            return true;
        }
      });
    });

    const totalItems = filtered.length;
    const totalPages = Math.ceil(totalItems / pageSize);
    const startIndex = (page - 1) * pageSize;

    return {
      items: filtered.slice(startIndex, startIndex + pageSize),
      page,
      pageSize,
      totalItems,
      totalPages,
    };
  }

  return {
    getGalleryContent,
    createUpdateGalleryContent,
    getGalleryContentForWebPage,
    getGalleryItemsPage,
  };
}
export type GalleryServiceType = ReturnType<typeof GalleryServices>;
export default GalleryServices;
