import { BadRequestException } from '@nestjs/common';
import { getImageURL } from '../common/upload/image-upload-config.js';
import { EventContent, EventItemModel } from '../model/events.model.js';
import FileService from './file.servcice.js';
import {
  createDefaultPaginationResponse,
  PaginatedResponse,
  PaginationFilter,
  PaginationQuery,
} from '../model/pagination.model.js';
import { ServiceItemModel } from '../model/services.model.js';

function EventsServices() {
  const file = FileService<EventContent>('events');

  async function GetEvents(): Promise<EventContent | null> {
    return await file.readFile();
  }

  function resolvedEventsImageURL(
    item: EventItemModel,
    previousItems?: EventItemModel[],
    files?: Express.Multer.File[],
  ): string {
    const uploadedFile = files?.find(
      (uploaded) => uploaded.fieldname === item.id,
    );

    const previousItem = previousItems?.find(
      (previous) => previous.id === item.id,
    );

    const currentImageURL = item.imageURL || previousItem?.imageURL || '';

    return getImageURL('events')(
      uploadedFile ? [uploadedFile] : undefined,
      currentImageURL,
    );
  }

  function uploadEventImages(
    items: EventItemModel[],
    previousItems?: EventItemModel[],
    files?: Express.Multer.File[],
  ): EventItemModel[] {
    return items.map((item) => ({
      ...item,
      imageURL: resolvedEventsImageURL(item, previousItems, files),
    }));
  }

  function resolvedHeaderBackgroundImage(
    updated: EventContent,
    existing: EventContent | null,
    files?: Express.Multer.File[],
  ): string {
    const uploadedFile = files?.find(
      (uploaded) => uploaded.fieldname === 'headerBackgroundImage',
    );

    const currentImageURL =
      updated.header?.imageURL || existing?.header?.imageURL || '';

    return getImageURL('events')(
      uploadedFile ? [uploadedFile] : undefined,
      currentImageURL,
    );
  }

  function mergeEventContent(
    existing: EventContent | null,
    updated: EventContent,
    updatedItems: EventItemModel[],
    headerBackgroundImage: string,
  ): EventContent {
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
      eventItems: updatedItems,
    };
  }

  async function CreateAndUpdateEventContent(
    content: EventContent,
    files?: Express.Multer.File[],
  ): Promise<EventContent> {
    if (!content || !Array.isArray(content.eventItems)) {
      throw new BadRequestException('Invalid event content');
    }

    const existingEventContent = await file.readFile();
    const previousItems = existingEventContent?.eventItems;

    const updatedItems = uploadEventImages(
      content.eventItems,
      previousItems,
      files,
    );

    const headerBackgroundImage = resolvedHeaderBackgroundImage(
      content,
      existingEventContent,
      files,
    );

    const updatedContent = mergeEventContent(
      existingEventContent,
      content,
      updatedItems,
      headerBackgroundImage,
    );

    await file.writeFile(updatedContent);

    return updatedContent;
  }
  async function getEventItemsPage(
    query: PaginationQuery,
  ): Promise<PaginatedResponse<EventItemModel>> {
    const eventContent = await file.readFile();

    if (!eventContent) return createDefaultPaginationResponse<EventItemModel>();

    query.IsRequestFromWeb =
      String(query.IsRequestFromWeb).trim().toLowerCase() === 'true';

    const page = Math.max(1, Number(query.page) || 1);
    const pageSize = Math.min(100, Math.max(1, Number(query.pageSize) || 12));
    const search = (query.search ?? '').toLowerCase();
    const filters = query.filters ? JSON.parse(query.filters ?? '') : [];
    const filtered = eventContent.eventItems.filter((item) => {
      // Public requests can only include published gallery items.
      const matchesPublication =
        !query.IsRequestFromWeb || item.status === 'published';
      const matchesSearch =
        !search ||
        [
          item.category,
          item.date,
          item.decription,
          item.time,
          item.title,
          item.venue,
        ].some((value) =>
          String(value ?? '')
            .toLowerCase()
            .includes(search),
        );

      // Each supplied filter must match.
      const matchesFilters = filters.every((filter: PaginationFilter) => {
        const value = String(filter.value ?? '')
          .trim()
          .toLowerCase();

        // An empty filter value means "do not filter by this field".
        if (!value) return true;

        switch (filter.name) {
          case 'category':
            if (value === 'all') return true;

            return (
              String(item.category ?? '')
                .trim()
                .toLowerCase() === value
            );

          case 'status':
            if (value === 'published')
              return item.status.toLowerCase() === value;
            if (value === 'draft') return item.status.toLowerCase() === value;
            return true;

          case 'featured':
            if (value === 'true') return item.featured === true;
            if (value === 'false') return item.featured === false;
            return true;

          default:
            // Ignore unknown filter names rather than filtering out every item.
            return true;
        }
      });

      return matchesPublication && matchesSearch && matchesFilters;
    });

    const totalItems = filtered.length;
    const totalPages = Math.ceil(totalItems / pageSize);
    const startIndex = (page - 1) * pageSize;
    const response: PaginatedResponse<EventItemModel> = {
      items: filtered.slice(startIndex, startIndex + pageSize),
      page,
      pageSize,
      totalItems,
      totalPages,
    };
    return response;
  }
  return {
    GetEvents,
    CreateAndUpdateEventContent,
    getEventItemsPage,
  };
}

export type EVENTSSERVICETYPE = ReturnType<typeof EventsServices>;
export default EventsServices;
