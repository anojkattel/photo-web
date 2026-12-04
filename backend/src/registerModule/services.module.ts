import { Module } from '@nestjs/common';
import { AuthModule } from './auth.module.js';
import { ServicesController } from '../controller/services.controller.js';
import { SERVICE_SERVICE } from '../constants.js';
import ServiceServices, {
  SERVICESERVICETYPE,
} from '../services/service.services.js';

@Module({
  imports: [AuthModule],
  controllers: [ServicesController],
  providers: [
    AuthModule,
    {
      provide: SERVICE_SERVICE,
      useFactory: (): SERVICESERVICETYPE => {
        return ServiceServices();
      },
    },
  ],
  exports: [SERVICE_SERVICE],
})
export class ServiceModule {}
