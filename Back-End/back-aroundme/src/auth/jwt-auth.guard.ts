import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import type { Request } from 'express';
import jwt from 'jsonwebtoken';

export interface AuthenticatedUser {
  sub: string;
  role?: string;
}

export interface AuthenticatedRequest extends Request {
  user: AuthenticatedUser;
}

@Injectable()
export class JwtAuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const authorization = request.headers.authorization;

    if (!authorization || Array.isArray(authorization)) {
      throw new UnauthorizedException('Authentication required');
    }

    const [scheme, token] = authorization.split(' ');

    if (scheme?.toLowerCase() !== 'bearer' || !token) {
      throw new UnauthorizedException('Invalid authorization header');
    }

    let payload: string | jwt.JwtPayload;

    try {
      payload = jwt.verify(token, process.env.JWT_SECRET ?? 'dev-secret');
    } catch {
      throw new UnauthorizedException('Invalid or expired token');
    }

    if (typeof payload === 'string' || typeof payload.sub !== 'string') {
      throw new UnauthorizedException('Invalid token payload');
    }

    request.user = {
      sub: payload.sub,
      role: typeof payload.role === 'string' ? payload.role : undefined,
    };

    return true;
  }
}
