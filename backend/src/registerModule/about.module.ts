import { Module } from '@nestjs/common';
import { ABOUT_SERVICE } from '../constants.js';
import { AboutController } from '../controller/about.controller.js';
import AboutService, { AboutServiceType } from '../services/about.service.js';
import { AuthModule } from './auth.module.js';
@Module({
  imports: [AuthModule],
  controllers: [AboutController],
  providers: [
    AuthModule,
    {
      provide: ABOUT_SERVICE,
      useFactory: (): AboutServiceType => {
        return AboutService();
      },
    },
  ],

  exports: [ABOUT_SERVICE],
})
export class AboutModule {}
