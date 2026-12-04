import { Module } from '@nestjs/common';
import { createObserveModule } from '@nestjs/observe';
import { AboutModule } from './registerModule/about.module.js';
import { AuthModule } from './registerModule/auth.module.js';
import { HomeModule } from './registerModule/home.module.js';
import { GalleryModule } from './registerModule/gallery.module.js';
import { UtilityModule } from './registerModule/utility.module.js';
import { FAQModule } from './registerModule/faq.module.js';
import { EventsModule } from './registerModule/events.module.js';
import { ServiceModule } from './registerModule/services.module.js';
import { ContactModule } from './registerModule/contact.module.js';
import { MessageModule } from './registerModule/message.module.js';
import { BookModule } from './registerModule/books.module.js';

export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
  imports: [
    AboutModule,
    AuthModule,
    HomeModule,
    GalleryModule,
    UtilityModule,
    FAQModule,
    EventsModule,
    ServiceModule,
    ContactModule,
    MessageModule,
    BookModule,
  ],
})
export class AppModule {}
