import { FQAContent } from '../model/faq.model.js';
import {
  createDefaultPaginationResponse,
  PaginatedResponse,
  PaginationFilter,
  PaginationQuery,
} from '../model/pagination.model.js';
import FileService from './file.servcice.js';

function FAQService() {
  const file = FileService<FQAContent[]>('faq');

  //GET FAQ CONTENT
  async function GetFAQContent(
    query: PaginationQuery,
  ): Promise<PaginatedResponse<FQAContent> | null> {
    const faqs = await file.readFile();
    if (!faqs) return createDefaultPaginationResponse<FQAContent>();

    query.IsRequestFromWeb =
      String(query.IsRequestFromWeb).trim().toLowerCase() === 'true';

    const page = Math.max(1, Number(query.page) || 1);
    const pageSize = Math.min(100, Math.max(1, Number(query.pageSize) || 12));
    const search = (query.search ?? '').toLowerCase();
    const filters = query.filters ? JSON.parse(query.filters ?? '') : [];
    const filtered = faqs.filter((item) => {
      // Public requests can only include published gallery items.
      const matchesPublication =
        !query.IsRequestFromWeb || item.status === 'published';
      const matchesSearch =
        !search ||
        [item.answer, item.category, item.question, item.status].some((value) =>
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
    const response: PaginatedResponse<FQAContent> = {
      items: filtered.slice(startIndex, startIndex + pageSize),
      page,
      pageSize,
      totalItems,
      totalPages,
    };
    return response;
  }

  // Create or update FAQ content
  async function CreateUpdateFAQContent(
    content: FQAContent,
  ): Promise<FQAContent> {
    const faqData = (await file.readFile()) ?? [];

    const existingIndex = faqData.findIndex((faq) => faq.id === content.id);

    if (existingIndex !== -1) {
      // Update existing FAQ
      faqData[existingIndex] = {
        ...faqData[existingIndex],
        ...content,
      };
    } else {
      // Add new FAQ
      content.order = Math.max(0, ...faqData.map((faq) => faq.order)) + 1;
      faqData.push(content);
    }

    await file.writeFile(faqData);

    return content;
  }

  // Delete FAQ by ID
  async function DeleteFaq(id: number): Promise<boolean> {
    const faqData = (await file.readFile()) ?? [];
    const existingIndex = faqData.findIndex((faq) => faq.id === id);
    if (existingIndex === -1) {
      return false;
    }
    faqData.splice(existingIndex, 1);

    await file.writeFile(faqData);

    return true;
  }

  return {
    GetFAQContent,
    CreateUpdateFAQContent,
    DeleteFaq,
  };
}
export type FAQSeriveType = ReturnType<typeof FAQService>;
export default FAQService;
