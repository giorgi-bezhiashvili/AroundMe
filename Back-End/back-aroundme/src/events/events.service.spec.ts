import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException } from '@nestjs/common';
import { EventsService } from './events.service';
import { Event } from '../models/eventsSchema';

jest.mock('@nestjs/mongoose', () => {
  const { Inject } =
    jest.requireActual<typeof import('@nestjs/common')>('@nestjs/common');
  return {
    InjectModel: (name: string) => Inject(`${name}Model`),
    Prop: () => () => undefined,
    Schema: () => (target: unknown) => target,
    SchemaFactory: {
      createForClass: () => ({}),
    },
  };
});

describe('EventsService', () => {
  let service: EventsService;
  const eventModel = {
    create: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EventsService,
        {
          provide: `${Event.name}Model`,
          useValue: eventModel,
        },
      ],
    }).compile();

    service = module.get<EventsService>(EventsService);
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('rejects an event with a past date', () => {
    expect(() => service.create({ date: '2000-01-01T00:00:00.000Z' })).toThrow(
      BadRequestException,
    );
    expect(eventModel.create).not.toHaveBeenCalled();
  });

  it('creates an event with a future date', async () => {
    const futureDate = new Date(Date.now() + 86_400_000).toISOString();
    eventModel.create.mockResolvedValue({ date: futureDate });

    await expect(service.create({ date: futureDate })).resolves.toEqual({
      date: futureDate,
    });
    expect(eventModel.create).toHaveBeenCalledWith({ date: futureDate });
  });
});
