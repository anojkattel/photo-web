import { getImageURL } from '../common/upload/image-upload-config.js';
import {
  createDefaultPaginationResponse,
  PaginatedResponse,
  PaginationFilter,
  PaginationQuery,
} from '../model/pagination.model.js';
import { ServiceItemModel, ServicesContent } from '../model/services.model.js';
import FileService from './file.servcice.js';

function ServiceServices() {
  const file = FileService<ServicesContent>('services');

  //Get Service Content
  async function getServicesContent(): Promise<ServicesContent | null> {
    return await file.readFile();
  }

  //get content for public web page
  async function getServiceContentForWebpage(): Promise<ServicesContent | null> {
    const result = await file.readFile();

    if (!result) {
      return null;
    }

    return {
      ...result,
      packages: result.packages?.filter((item) => item.isPublic) ?? [],
      services: result.services?.filter((item) => item.isPublic) ?? [],
    };
  }
  async function CreateUpdateServicesContent(
    content: ServicesContent,
    files: Express.Multer.File[],
  ): Promise<ServicesContent | null> {
    const existingData = await file.readFile();

    const previousItems = existingData?.services;

    const updatedItems = uploadServicesImages(
      content.services,
      previousItems,
      files,
    );

    const headerBackgroundImage = resolvedHeaderBackgroundImage(
      content,
      existingData,
      files,
    );

    const updatedContent = mergeServiceContent(
      existingData,
      content,
      updatedItems,
      headerBackgroundImage,
    );
    await file.writeFile(updatedContent);
    return updatedContent;
  }
  function resolvedServicesImageURL(
    item: ServiceItemModel,
    previousItems?: ServiceItemModel[],
    files?: Express.Multer.File[],
  ): string {
    const uploadedFile = files?.find(
      (uploaded) => uploaded.fieldname === item.id,
    );

    const previousItem = previousItems?.find(
      (previous) => previous.id === item.id,
    );
    const currentImageURL = item.imageURL || previousItem?.imageURL || '';

    const img = getImageURL('services')(
      uploadedFile ? [uploadedFile] : undefined,
      currentImageURL,
    );
    return img;
  }

  function uploadServicesImages(
    items: ServiceItemModel[],
    previousItems?: ServiceItemModel[],
    files?: Express.Multer.File[],
  ): ServiceItemModel[] {
    return items.map((item) => ({
      ...item,
      imageURL: resolvedServicesImageURL(item, previousItems, files),
    }));
  }

  function resolvedHeaderBackgroundImage(
    updated: ServicesContent,
    existing: ServicesContent | null,
    files?: Express.Multer.File[],
  ): string {
    const uploadedFile = files?.find(
      (uploaded) => uploaded.fieldname === 'headerBackgroundImage',
    );
    console.log('file', files, 'bgi', uploadedFile);
    const currentImageURL =
      updated.header?.imageURL || existing?.header?.imageURL || '';

    return getImageURL('services')(
      uploadedFile ? [uploadedFile] : undefined,
      currentImageURL,
    );
  }

  function mergeServiceContent(
    existing: ServicesContent | null,
    updated: ServicesContent,
    updatedItems: ServiceItemModel[],
    headerBackgroundImage: string,
  ): ServicesContent {
    return {
      ...(existing ?? {}),
      ...updated,
      header: {
        ...(existing?.header ?? {}),
        ...(updated.header ?? {}),
        imageURL: headerBackgroundImage,
      },
      footer: {
        ...(existing?.footer ?? {}),
        ...(updated.footer ?? {}),
      },
      services: updatedItems,
    };
  }
  async function getServiceItemsPage(
    query: PaginationQuery,
  ): Promise<PaginatedResponse<ServiceItemModel>> {
    const serviceContent = await file.readFile();
    if (!serviceContent) {
      return createDefaultPaginationResponse<ServiceItemModel>();
    }
    query.IsRequestFromWeb =
      String(query.IsRequestFromWeb).toLowerCase() === 'true';

    const page = Math.max(1, Number(query.page) || 1);
    const pageSize = Math.min(100, Math.max(1, Number(query.pageSize) || 12));
    const search = (query.search ?? '').toLowerCase();

    const filters = query.filters ? JSON.parse(query.filters ?? '') : [];

    const filtered = serviceContent.services.filter((item) => {
      // Public requests can only include published gallery items.
      const matchesPublication =
        !query.IsRequestFromWeb || item.isPublic === true;

      const matchesSearch =
        !search ||
        [
          item.title,
          item.category,
          item.description,
          item.duration,
          item.price,
          item.shortDescription,
          item.features,
        ].some((value) =>
          String(value ?? '')
            .toLowerCase()
            .includes(search),
        );

      if (!matchesPublication || !matchesSearch) return false;

      //All active filters must match the current item.

      return filters.every((filter: PaginationFilter) => {
        const name = String(filter.name ?? '')
          .trim()
          .toLowerCase();

        const value = String(filter.value ?? '')
          .trim()
          .toLowerCase();

        //Ignore empty filter values.
        if (!value) return true;

        switch (name) {
          case 'category':
            //'all' means no category restriction.
            if (value === 'all category') return true;

            return (
              String(item.category ?? '')
                .trim()
                .toLowerCase() === value
            );

          case 'status':
            if (value === 'published') return item.isPublic === true;
            if (value === 'draft') return item.isPublic === false;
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
    getServicesContent,
    getServiceContentForWebpage,
    CreateUpdateServicesContent,
    getServiceItemsPage,
  };
}
export type SERVICESERVICETYPE = ReturnType<typeof ServiceServices>;
export default ServiceServices;
