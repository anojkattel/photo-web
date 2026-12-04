import { Module } from '@nestjs/common';
import { AuthModule } from './auth.module.js';
import { MessageController } from '../controller/message.controller.js';
import { MESSAGE_SERVICE } from '../constants.js';
import MessageServices, {
  MESSAGESERVICETYPE,
} from '../services/message.service.js';

@Module({
  imports: [AuthModule],
  controllers: [MessageController],
  providers: [
    AuthModule,
    {
      provide: MESSAGE_SERVICE,
      useFactory: (): MESSAGESERVICETYPE => {
        return MessageServices();
      },
    },
  ],
})
export class MessageModule {}
