import { BadRequestException, Injectable } from '@nestjs/common';
import { CreateEventDto } from './dto/create-event.dto';
import { UpdateEventDto } from './dto/update-event.dto';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Event, EventDocument } from '../models/eventsSchema';
@Injectable()
export class EventsService {
  constructor(
    @InjectModel(Event.name) private eventModel: Model<EventDocument>,
  ) {}

  create(createEventDto: CreateEventDto) {
    const eventDate = new Date(createEventDto.date);

    if (Number.isNaN(eventDate.getTime())) {
      throw new BadRequestException('Event date must be a valid date');
    }

    if (eventDate.getTime() < Date.now()) {
      throw new BadRequestException('Event date cannot be in the past');
    }

    return this.eventModel.create(createEventDto);
  }

  findAll() {
    return `This action returns all events`;
  }

  findOne(id: number) {
    return `This action returns a #${id} event`;
  }

  update(id: number, updateEventDto: UpdateEventDto) {
    return this.eventModel.findByIdAndUpdate(id, updateEventDto, { new: true });
  }

  remove(id: number) {
    return `This action removes a #${id} event`;
  }
}
