import {
  Body,
  ConflictException,
  Controller,
  Delete,
  Get,
  Inject,
  InternalServerErrorException,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { FAQ_SERVICE } from '../constants.js';
import type { FAQSeriveType } from '../services/faq.service.js';
import { AuthGuard } from '../services/auth.guard.js';
import type { FQAContent } from '../model/faq.model.js';
import type { PaginationQuery } from '../model/pagination.model.js';

@Controller('FAQ')
export class FAQController {
  constructor(
    @Inject(FAQ_SERVICE)
    private readonly faqServices: FAQSeriveType,
  ) {}

  @Get('GetFAQContent')
  async GetFAQContent(@Query() query: PaginationQuery) {
    const result = await this.faqServices.GetFAQContent(query);
    return result;
  }

  @Post('CreateUpdateFAQContent')
  @UseGuards(AuthGuard)
  async CreateUpdateFAQContent(@Body() content: FQAContent) {
    try {
      const data = await this.faqServices.CreateUpdateFAQContent(content);
      return data;
    } catch (error) {
      if (
        error instanceof Error &&
        error.message === 'FAQ content already exists'
      ) {
        throw new ConflictException(error.message);
      }
      throw new InternalServerErrorException(
        error instanceof Error
          ? error.message
          : 'Unable to create update FAQ content.',
      );
    }
  }

  @Delete('deleteFaq/:id')
  @UseGuards(AuthGuard)
  async deleteFAQ(@Param('id') id: number) {
    id = Number(id);
    return await this.faqServices.DeleteFaq(id);
  }
}
