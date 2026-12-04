import { Controller, Get, Inject, Param, Query } from '@nestjs/common';
import type { BookServiceType } from '../services/books.service.js';
import { Book_Service } from '../constants.js';
import { BooksQueryDto } from '../model/books.model.js';

@Controller('books')
export class BooksController {
  constructor(
    @Inject(Book_Service)
    private readonly booksService: BookServiceType,
  ) {}

  @Get()
  findAll(@Query() query: BooksQueryDto) {
    return this.booksService.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.booksService.findOne(id);
  }
}
