import {
  ConflictException,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import type { Model } from 'mongoose';
import type { User, UserDocument } from '../models/userSchema';
import { LoginDto, RegisterDto } from './auth.dto';

@Injectable()
export class AuthService {
  constructor(@Inject('UserModel') private readonly userModel: Model<User>) {}

  async register(dto: RegisterDto) {
    const password = await bcrypt.hash(dto.password, 12);

    try {
      const user = await this.userModel.create({
        email: dto.email,
        userName: dto.userName,
        password,
      });

      return this.createAuthResponse(user);
    } catch (error: unknown) {
      if (this.isDuplicateKeyError(error)) {
        throw new ConflictException('Email or username is already registered');
      }

      throw error;
    }
  }

  async login(dto: LoginDto) {
    const user = await this.userModel.findOne({ email: dto.email });

    if (!user || !(await bcrypt.compare(dto.password, user.password))) {
      throw new UnauthorizedException('Invalid email or password');
    }

    return this.createAuthResponse(user);
  }

  private createAuthResponse(user: UserDocument) {
    const payload = {
      sub: user._id.toString(),
      email: user.email,
      userName: user.userName,
      role: user.role,
    };

    return {
      access_token: jwt.sign(payload, process.env.JWT_SECRET ?? 'dev-secret', {
        expiresIn: '1d',
      }),
      user: {
        id: payload.sub,
        email: payload.email,
        userName: payload.userName,
        role: payload.role,
      },
    };
  }

  private isDuplicateKeyError(error: unknown): boolean {
    return (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      error.code === 11000
    );
  }
}
