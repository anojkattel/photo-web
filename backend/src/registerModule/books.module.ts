import { Module } from '@nestjs/common';
import { AuthModule } from './auth.module.js';
import BooksService, { BookServiceType } from '../services/books.service.js';
import { Book_Service } from '../constants.js';
import { BooksController } from '../controller/books.controller.js';

@Module({
  imports: [AuthModule],
  controllers: [BooksController],
  providers: [
    AuthModule,
    {
      provide: Book_Service,
      useFactory: (): BookServiceType => {
        return BooksService();
      },
    },
  ],
})
export class BookModule {}
