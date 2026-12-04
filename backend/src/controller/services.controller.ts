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
import { SERVICE_SERVICE } from '../constants.js';
import type { SERVICESERVICETYPE } from '../services/service.services.js';
import { AuthGuard } from '../services/auth.guard.js';
import { AnyFilesInterceptor } from '@nestjs/platform-express';
import { imageUploadConfig } from '../common/upload/image-upload-config.js';
import { ServicesContent } from '../model/services.model.js';
import type { PaginationQuery } from '../model/pagination.model.js';

@Controller('Services')
export class ServicesController {
  constructor(
    @Inject(SERVICE_SERVICE)
    private readonly serviceServices: SERVICESERVICETYPE,
  ) {}

  @Post('CreateUpdateServicesContent')
  @UseGuards(AuthGuard)
  @UseInterceptors(AnyFilesInterceptor(imageUploadConfig('services')))
  async CreateUpdateServicesContent(
    @Body('content') content: string,
    @UploadedFiles() files: Express.Multer.File[],
  ) {
    try {
      const serviceData: ServicesContent = JSON.parse(content);
      const result = await this.serviceServices.CreateUpdateServicesContent(
        serviceData,
        files,
      );
      return {
        success: true,
        message: 'Service content created/updated successfully.',
        data: result,
      };
    } catch (error) {
      if (
        error instanceof Error &&
        error.message === 'Service content already exists'
      ) {
        throw new ConflictException(error.message);
      }
      throw new InternalServerErrorException(
        error instanceof Error
          ? error.message
          : 'Unable to create update service content.',
      );
    }
  }

  @UseGuards(AuthGuard)
  @Get('getServicesContent')
  async getServicesContent() {
    const result = await this.serviceServices.getServicesContent();
    return {
      success: true,
      message: 'Services content retrived successfully.',
      data: result,
    };
  }

  @Get('getServiceContentForWebpage')
  async getServiceContentForWebpage() {
    const result = await this.serviceServices.getServiceContentForWebpage();
    return {
      success: true,
      message: 'Services content retrived successfully.',
      data: result,
    };
  }
  @Get('getServiceItemsPage')
  async getServiceItemsPage(@Query() query: PaginationQuery) {
    const result = await this.serviceServices.getServiceItemsPage(query);

    return result;
  }
}
