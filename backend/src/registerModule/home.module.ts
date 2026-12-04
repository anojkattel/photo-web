import { Module } from '@nestjs/common';
import { AuthModule } from './auth.module.js';
import { HomeController } from '../controller/home.controller.js';
import { HOME_SERVICE } from '../constants.js';
import HomeService, { HomeServiceType } from '../services/home.service.js';

@Module({
  imports: [AuthModule],
  controllers: [HomeController],
  providers: [
    AuthModule,
    {
      provide: HOME_SERVICE,
      useFactory: (): HomeServiceType => {
        return HomeService();
      },
    },
  ],
})
export class HomeModule {}
