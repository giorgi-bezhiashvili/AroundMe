import { ExecutionContext, UnauthorizedException } from '@nestjs/common';
import jwt from 'jsonwebtoken';
import { AuthenticatedRequest, JwtAuthGuard } from './jwt-auth.guard';

describe('JwtAuthGuard', () => {
  const guard = new JwtAuthGuard();

  function contextFor(authorization?: string): ExecutionContext {
    const request = {
      headers: { authorization },
    } as AuthenticatedRequest;

    return {
      switchToHttp: () => ({
        getRequest: () => request,
      }),
    } as ExecutionContext;
  }

  it('verifies a JWT and adds the authenticated user', () => {
    const token = jwt.sign(
      { sub: 'user-id', role: 'user' },
      process.env.JWT_SECRET ?? 'dev-secret',
    );
    const context = contextFor(`Bearer ${token}`);

    expect(guard.canActivate(context)).toBe(true);
    expect(context.switchToHttp().getRequest().user).toEqual({
      sub: 'user-id',
      role: 'user',
    });
  });

  it('rejects missing authentication', () => {
    expect(() => guard.canActivate(contextFor())).toThrow(
      UnauthorizedException,
    );
  });

  it('rejects an invalid JWT', () => {
    expect(() => guard.canActivate(contextFor('Bearer invalid'))).toThrow(
      UnauthorizedException,
    );
  });
});
