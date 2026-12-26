import { Test, TestingModule } from '@nestjs/testing';
import { ForbiddenException } from '@nestjs/common';
import { CommentsService } from './comments.service';
import { Comment } from './entities/comment.entity';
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

describe('CommentsService', () => {
  let service: CommentsService;
  const commentModel = {
    create: jest.fn(),
    findById: jest.fn(),
    findByIdAndDelete: jest.fn(),
  };
  const eventModel = {
    findById: jest.fn(),
    findByIdAndUpdate: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CommentsService,
        {
          provide: `${Comment.name}Model`,
          useValue: commentModel,
        },
        {
          provide: `${Event.name}Model`,
          useValue: eventModel,
        },
      ],
    }).compile();

    service = module.get<CommentsService>(CommentsService);
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('adds a new comment id to the event', async () => {
    const eventId = '507f1f77bcf86cd799439011';
    const commentId = '507f191e810c19729de860ea';
    eventModel.findById.mockReturnValue({
      exec: jest.fn().mockResolvedValue({ _id: eventId }),
    });
    commentModel.create.mockResolvedValue({
      _id: { toString: () => commentId },
    });

    await service.create({ eventId, content: 'Hello' }, { sub: 'user-id' });

    expect(commentModel.create).toHaveBeenCalledWith({
      eventId,
      userId: 'user-id',
      content: 'Hello',
    });
    expect(eventModel.findByIdAndUpdate).toHaveBeenCalledWith(eventId, {
      $push: { comments: commentId },
    });
  });

  it('allows the comment author to delete', async () => {
    const id = '507f191e810c19729de860ea';
    commentModel.findById.mockReturnValue({
      exec: jest.fn().mockResolvedValue({
        eventId: '507f1f77bcf86cd799439011',
        userId: 'user-id',
      }),
    });

    await expect(
      service.remove(id, { sub: 'user-id', role: 'user' }),
    ).resolves.toEqual({ deleted: true });
    expect(commentModel.findByIdAndDelete).toHaveBeenCalledWith(id);
  });

  it('allows an admin to delete another user comment', async () => {
    const id = '507f191e810c19729de860ea';
    commentModel.findById.mockReturnValue({
      exec: jest.fn().mockResolvedValue({
        eventId: '507f1f77bcf86cd799439011',
        userId: 'other-user',
      }),
    });

    await expect(
      service.remove(id, { sub: 'admin-id', role: 'admin' }),
    ).resolves.toEqual({ deleted: true });
  });

  it('rejects deletion by a different user', async () => {
    const id = '507f191e810c19729de860ea';
    commentModel.findById.mockReturnValue({
      exec: jest.fn().mockResolvedValue({
        eventId: '507f1f77bcf86cd799439011',
        userId: 'other-user',
      }),
    });

    await expect(
      service.remove(id, { sub: 'user-id', role: 'user' }),
    ).rejects.toThrow(ForbiddenException);
    expect(commentModel.findByIdAndDelete).not.toHaveBeenCalled();
  });
});
