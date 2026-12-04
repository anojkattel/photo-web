import { Module } from '@nestjs/common';
import { AuthModule } from './auth.module.js';
import { GalleryController } from '../controller/gallery.controller.js';
import { GALLERY_SERVICE } from '../constants.js';
import GalleryServices, {
  GalleryServiceType,
} from '../services/gallery.service.js';

@Module({
  imports: [AuthModule],
  controllers: [GalleryController],
  providers: [
    AuthModule,
    {
      provide: GALLERY_SERVICE,
      useFactory: (): GalleryServiceType => {
        return GalleryServices();
      },
    },
  ],
})
export class GalleryModule {}
