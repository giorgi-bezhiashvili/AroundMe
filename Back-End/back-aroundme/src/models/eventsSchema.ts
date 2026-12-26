import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type EventDocument = HydratedDocument<Event>;

@Schema({ timestamps: true })
export class Event {
  @Prop({ required: true, unique: true })
  location!: string;
  @Prop({ required: true, unique: true })
  name!: string;
  @Prop({})
  description!: string;
  @Prop({ required: true, expires: '100d' })
  date!: Date;
  @Prop({ required: true })
  images!: string[];
  @Prop({ default: [] })
  comments!: string[];
}
export const EventsSchema = SchemaFactory.createForClass(Event);
