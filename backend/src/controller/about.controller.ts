import {
  Body,
  ConflictException,
  Controller,
  Get,
  Inject,
  InternalServerErrorException,
  NotFoundException,
  Post,
  Put,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';

import { ABOUT_SERVICE } from '../constants.js';
import { CreateAboutDto } from '../dto/about/create-about.dto.js';
import { UpdateAboutDto } from '../dto/about/updat-about.dto.js';
import type { AboutServiceType } from '../services/about.service.js';
import { AuthGuard } from '../services/auth.guard.js';
import { FileInterceptor } from '@nestjs/platform-express';
import { imageUploadConfig } from '../common/upload/image-upload-config.js';

@Controller('about')
export class AboutController {
  constructor(
    @Inject(ABOUT_SERVICE)
    private readonly aboutService: AboutServiceType,
  ) {}

  // GET About content
  @Get('get')
  @UseGuards(AuthGuard)
  async getAboutContent() {
    const result = await this.aboutService.getAboutContent();

    if (result === null) {
      throw new NotFoundException('About content not found');
    }

    return {
      success: true,
      message: 'About content retrieved successfully',
      data: result,
    };
  }
  // CREATE About content
  @Post('createAboutContent')
  @UseGuards(AuthGuard)
  @UseInterceptors(FileInterceptor('image', imageUploadConfig('about')))
  async createAboutContent(
    @Body('content') content: string,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    try {
      const aboutData: CreateAboutDto = JSON.parse(content);

      if (file) {
        aboutData.imageURL = `/uploads/about/${file.filename}`;
      }
      const result = await this.aboutService.createAboutContent(aboutData);

      return {
        success: true,
        message: 'About content created successfully',
        data: result,
      };
    } catch (error) {
      if (
        error instanceof Error &&
        error.message === 'About content already exists'
      ) {
        throw new ConflictException(error.message);
      }

      throw new InternalServerErrorException(
        error instanceof Error
          ? error.message
          : 'Unable to create About content',
      );
    }
  }

  // UPDATE About content
  @Put('updateAboutContent')
  @UseGuards(AuthGuard)
  @UseInterceptors(FileInterceptor('image', imageUploadConfig('about')))
  async updateAboutContent(
    @Body('content') content: string,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    try {
      const updateAboutContent: UpdateAboutDto = JSON.parse(content);
      if (file) {
        updateAboutContent.imageURL = `/uploads/about/${file.filename}`;
      }
      const result =
        await this.aboutService.updateAboutContent(updateAboutContent);

      return {
        success: true,
        message: 'About content updated successfully',
        data: result,
      };
    } catch (error) {
      if (
        error instanceof Error &&
        error.message === 'About content not found'
      ) {
        throw new NotFoundException(error.message);
      }

      throw new InternalServerErrorException(
        error instanceof Error
          ? error.message
          : 'Unable to update About content',
      );
    }
  }
  @Get('getAboutContentForWebPage')
  async getAboutContentForWebPage() {
    const result = await this.aboutService.getAboutContent();
    if (result === null) {
      throw new NotFoundException('About content not found');
    }
    const { id, ...publicAbout } = result;
    return {
      success: true,
      message: 'About content retrieved successfully',
      data: {
        ...publicAbout,
        stats: publicAbout.stats?.map(({ id, ...stat }) => stat),
        values: publicAbout.values?.map(({ id, ...value }) => value),
      },
    };
  }
}
