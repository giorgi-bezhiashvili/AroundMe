import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AdminGuard } from '../auth/admin.guard';
import { Event, EventsSchema } from '../models/eventsSchema';
import { EventsService } from './events.service';
import { EventsController } from './events.controller';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Event.name, schema: EventsSchema }]),
  ],
  controllers: [EventsController],
  providers: [EventsService, AdminGuard],
})
export class EventsModule {}
