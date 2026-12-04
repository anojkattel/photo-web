import {
  Body,
  Controller,
  Get,
  Inject,
  Post,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { HOME_SERVICE } from '../constants.js';
import type { HomeServiceType } from '../services/home.service.js';
import { AuthGuard } from '../services/auth.guard.js';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { imageUploadConfig } from '../common/upload/image-upload-config.js';
import type { HomeUploadedFiles } from '../model/home.model.js';

@Controller('Home')
export class HomeController {
  constructor(
    @Inject(HOME_SERVICE)
    private readonly homeService: HomeServiceType,
  ) {}

  @Get('get')
  async getHomeContent() {
    const result = await this.homeService.getHomeContent();
    return {
      success: true,
      message: 'Home content retrived successfully.',
      data: result,
    };
  }

  // CREATE About content
  @Post('createUpdateHomeContent')
  @UseGuards(AuthGuard)
  @UseInterceptors(
    FileFieldsInterceptor(
      [
        { name: 'headerImage', maxCount: 1 },
        {
          name: 'introductionImage',
          maxCount: 1,
        },
        { name: 'serviceImage', maxCount: 1 },
        { name: 'galleryImage', maxCount: 1 },
        {
          name: 'callToActionImage',
          maxCount: 1,
        },
      ],
      imageUploadConfig('home'),
    ),
  )
  async createUpdateHomeContent(
    @Body('content') content: string,
    @UploadedFiles() files: HomeUploadedFiles,
  ) {
    const homeData = JSON.parse(content);
    return await this.homeService.createUpdateHomeContent(
      homeData,
      files ?? {},
    );
  }
}
