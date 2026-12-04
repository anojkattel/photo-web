import {
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import {
  Book,
  BooksQueryDto,
  PaginatedResponse,
} from '../model/books.model.js';
import FileService from './file.servcice.js';
function BooksService() {
  const file = FileService<Book[]>('books');

  async function findAll(
    query: BooksQueryDto,
  ): Promise<PaginatedResponse<Book>> {
    const books = (await file.readFile()) ?? [];

    const page = Math.max(1, Number(query.page) || 1);
    const pageSize = Math.min(100, Math.max(1, Number(query.pageSize) || 12));
    const search = (query.search ?? '').toLowerCase();
    const category = (query.category ?? '').toLowerCase();

    const filtered = books.filter((book) => {
      const matchesSearch =
        !search ||
        [book.title, book.author, book.category, book.description].some(
          (value) => value.toLowerCase().includes(search),
        );

      const matchesCategory =
        !category || book.category.toLowerCase() === category;

      return matchesSearch && matchesCategory;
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

  async function findOne(id: string): Promise<Book> {
    const books = (await file.readFile()) ?? [];
    const book = books.find((item) => item.id === id);

    if (!book) {
      throw new NotFoundException(`Book "${id}" was not found.`);
    }

    return book;
  }
  return {
    findOne,
    findAll,
  };
}
export type BookServiceType = ReturnType<typeof BooksService>;
export default BooksService;
