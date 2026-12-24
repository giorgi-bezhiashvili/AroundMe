import { Module } from '@nestjs/common';
import { AdminGuard } from '../auth/admin.guard';
import { EventsService } from './events.service';
import { EventsController } from './events.controller';

@Module({
  controllers: [EventsController],
  providers: [EventsService, AdminGuard],
})
export class EventsModule {}
