import { Module } from '@nestjs/common';
import { AuthModule } from './auth.module.js';
import { EVENTS_SERVICE } from '../constants.js';
import EventsServices, {
  EVENTSSERVICETYPE,
} from '../services/events.service.js';
import { EventsController } from '../controller/events.controller.js';

@Module({
  imports: [AuthModule],
  controllers: [EventsController],
  providers: [
    AuthModule,
    {
      provide: EVENTS_SERVICE,
      useFactory: (): EVENTSSERVICETYPE => {
        return EventsServices();
      },
    },
  ],
})
export class EventsModule {}
