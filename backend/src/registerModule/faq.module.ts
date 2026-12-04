import { Module } from '@nestjs/common';
import { AuthGuard } from '../services/auth.guard.js';
import { FAQController } from '../controller/faq.controller.js';
import { FAQ_SERVICE } from '../constants.js';
import FAQService, { FAQSeriveType } from '../services/faq.service.js';
import { AuthModule } from './auth.module.js';

@Module({
  imports: [AuthModule],
  controllers: [FAQController],
  providers: [
    AuthGuard,
    {
      provide: FAQ_SERVICE,
      useFactory: (): FAQSeriveType => {
        return FAQService();
      },
    },
  ],
})
export class FAQModule {}
