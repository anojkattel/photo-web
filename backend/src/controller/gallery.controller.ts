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
import { AnyFilesInterceptor } from '@nestjs/platform-express';
import { AuthGuard } from '../services/auth.guard.js';
import { GalleryContent } from '../model/gallery.model.js';
import type { GalleryServiceType } from '../services/gallery.service.js';
import { GALLERY_SERVICE } from '../constants.js';
import { imageUploadConfig } from '../common/upload/image-upload-config.js';
import type { PaginationQuery } from '../model/pagination.model.js';

@Controller('Gallery')
export class GalleryController {
  constructor(
    @Inject(GALLERY_SERVICE)
    private readonly galleryService: GalleryServiceType,
  ) {}

  @Get('getGalleryContent')
  async getGalleryContent() {
    const result = await this.galleryService.getGalleryContent();
    return {
      success: true,
      message: 'Gallery content retrived successfully.',
      data: result,
    };
  }
  @Post('CreateUpdateGalleryContent')
  @UseGuards(AuthGuard)
  @UseInterceptors(AnyFilesInterceptor(imageUploadConfig('gallery')))
  async CreateUpdateGalleryContent(
    @Body('content') content: string,
    @UploadedFiles() files?: Express.Multer.File[],
  ) {
    try {
      const galleryData: GalleryContent = JSON.parse(content);
      const result = await this.galleryService.createUpdateGalleryContent(
        galleryData,
        files,
      );
      return {
        success: true,
        message: 'Gallery content created/updated successfully.',
        data: result,
      };
    } catch (error) {
      if (
        error instanceof Error &&
        error.message === 'Gallery content already exists'
      ) {
        throw new ConflictException(error.message);
      }
      throw new InternalServerErrorException(
        error instanceof Error
          ? error.message
          : 'Unable to create update gallery content.',
      );
    }
  }

  @Get('getGalleryContentForWebPage')
  async getGalleryContentForWebPage() {
    const result = await this.galleryService.getGalleryContentForWebPage();
    return {
      success: true,
      message: 'Gallery data retrived successfully for website',
      data: result,
    };
  }

  @Get('getGalleryItemsPage')
  async getGalleryItemsPage(@Query() query: PaginationQuery) {
    const result = await this.galleryService.getGalleryItemsPage(query);
    return result;
  }
}
