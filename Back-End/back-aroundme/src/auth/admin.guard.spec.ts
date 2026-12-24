import {
  ExecutionContext,
  ForbiddenException,
  UnauthorizedException,
} from '@nestjs/common';
import jwt from 'jsonwebtoken';
import { AdminGuard } from './admin.guard';

describe('AdminGuard', () => {
  const guard = new AdminGuard();

  function contextFor(authorization?: string): ExecutionContext {
    return {
      switchToHttp: () => ({
        getRequest: () => ({ headers: { authorization } }),
      }),
    } as ExecutionContext;
  }

  it('allows an admin JWT', () => {
    const token = jwt.sign(
      { sub: 'user-id', role: 'admin' },
      process.env.JWT_SECRET ?? 'dev-secret',
    );

    expect(guard.canActivate(contextFor(`Bearer ${token}`))).toBe(true);
  });

  it('rejects a valid JWT without the admin role', () => {
    const token = jwt.sign(
      { sub: 'user-id', role: 'user' },
      process.env.JWT_SECRET ?? 'dev-secret',
    );

    expect(() => guard.canActivate(contextFor(`Bearer ${token}`))).toThrow(
      ForbiddenException,
    );
  });

  it('rejects missing authentication', () => {
    expect(() => guard.canActivate(contextFor())).toThrow(
      UnauthorizedException,
    );
  });
});
