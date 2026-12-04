import {
  Body,
  ConflictException,
  Controller,
  Get,
  Inject,
  InternalServerErrorException,
  Post,
  Query,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { EVENTS_SERVICE } from '../constants.js';
import type { EVENTSSERVICETYPE } from '../services/events.service.js';
import { AuthGuard } from '../services/auth.guard.js';
import { AnyFilesInterceptor } from '@nestjs/platform-express';
import { imageUploadConfig } from '../common/upload/image-upload-config.js';
import { EventContent, EventItemModel } from '../model/events.model.js';
import type {
  PaginatedResponse,
  PaginationQuery,
} from '../model/pagination.model.js';

@Controller('Events')
export class EventsController {
  constructor(
    @Inject(EVENTS_SERVICE)
    private readonly eventsService: EVENTSSERVICETYPE,
  ) {}

  @Get('getEventsContent')
  async GetEventsContent() {
    const result = await this.eventsService.GetEvents();
    return {
      success: true,
      message: 'Events content retrived successfully.',
      data: result,
    };
  }

  @Post('CreateUpdateEventsContent')
  @UseGuards(AuthGuard)
  @UseInterceptors(AnyFilesInterceptor(imageUploadConfig('events')))
  async CreateUpdateEventsContent(
    @Body('content') content: string,
    @UploadedFiles() files: Express.Multer.File[],
  ) {
    try {
      const eventsData: EventContent = JSON.parse(content);
      const result = await this.eventsService.CreateAndUpdateEventContent(
        eventsData,
        files,
      );
      return {
        success: true,
        message: 'Events content created/updated successfully.',
        data: result,
      };
    } catch (error) {
      if (
        error instanceof Error &&
        error.message === 'Event content already exists'
      ) {
        throw new ConflictException(error.message);
      }
      throw new InternalServerErrorException(
        error instanceof Error
          ? error.message
          : 'Unable to create update event content.',
      );
    }
  }

  @Get('getEventItemsPage')
  async getEventItemsPage(@Query() query: PaginationQuery) {
    const result = await this.eventsService.getEventItemsPage(query);
    return result;
  }

  @Get('getEventSericesPage')
  async getEventSericesPage(
    @Query() query: PaginationQuery,
  ): Promise<PaginatedResponse<EventItemModel>> {
    const result = await this.eventsService.getEventItemsPage(query);
    return result;
  }
}
