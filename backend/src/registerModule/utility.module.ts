import { Module } from '@nestjs/common';
import { UtilityController } from '../controller/utility.controller.js';
import { UTILITY_SERVICE } from '../constants.js';
import UtilityService, {
  UtilityServiceType,
} from '../services/utility.services.js';

@Module({
  controllers: [UtilityController],
  providers: [
    {
      provide: UTILITY_SERVICE,
      useFactory: (): UtilityServiceType => {
        return UtilityService();
      },
    },
  ],
})
export class UtilityModule {}
