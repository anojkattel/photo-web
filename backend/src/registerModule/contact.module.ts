import { Module } from '@nestjs/common';
import { AuthModule } from './auth.module.js';
import { ContactController } from '../controller/contact.controller.js';
import { CONTACT_SERVICE } from '../constants.js';
import ContactService, {
  CONTACTSERVICETYPE,
} from '../services/contact.service.js';

@Module({
  imports: [AuthModule],
  controllers: [ContactController],
  providers: [
    AuthModule,
    {
      provide: CONTACT_SERVICE,
      useFactory: (): CONTACTSERVICETYPE => {
        return ContactService();
      },
    },
  ],
})
export class ContactModule {}
