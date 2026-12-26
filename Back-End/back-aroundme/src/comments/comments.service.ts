import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { isValidObjectId } from 'mongoose';
import type { Model } from 'mongoose';
import type { AuthenticatedUser } from '../auth/jwt-auth.guard';
import { Event } from '../models/eventsSchema';
import type { EventDocument } from '../models/eventsSchema';
import { CreateCommentDto } from './dto/create-comment.dto';
import { Comment } from './entities/comment.entity';
import type { CommentDocument } from './entities/comment.entity';

@Injectable()
export class CommentsService {
  constructor(
    @InjectModel(Comment.name)
    private readonly commentModel: Model<CommentDocument>,
    @InjectModel(Event.name)
    private readonly eventModel: Model<EventDocument>,
  ) {}

  async create(createCommentDto: CreateCommentDto, user: AuthenticatedUser) {
    if (!isValidObjectId(createCommentDto.eventId)) {
      throw new BadRequestException('Event id must be a valid MongoDB id');
    }

    const event: EventDocument | null = await this.eventModel
      .findById(createCommentDto.eventId)
      .exec();

    if (!event) {
      throw new NotFoundException('Event not found');
    }

    const comment: CommentDocument = await this.commentModel.create({
      eventId: createCommentDto.eventId,
      userId: user.sub,
      content: createCommentDto.content,
    });

    await this.eventModel.findByIdAndUpdate(createCommentDto.eventId, {
      $push: { comments: comment._id.toString() },
    });

    return comment;
  }

  async remove(id: string, user: AuthenticatedUser) {
    if (!isValidObjectId(id)) {
      throw new BadRequestException('Comment id must be a valid MongoDB id');
    }

    const comment: CommentDocument | null = await this.commentModel
      .findById(id)
      .exec();

    if (!comment) {
      throw new NotFoundException('Comment not found');
    }

    if (user.role !== 'admin' && comment.userId !== user.sub) {
      throw new ForbiddenException(
        'Only the comment author or an admin can delete this comment',
      );
    }

    await this.commentModel.findByIdAndDelete(id);
    await this.eventModel.findByIdAndUpdate(comment.eventId, {
      $pull: { comments: id },
    });

    return { deleted: true };
  }
}
