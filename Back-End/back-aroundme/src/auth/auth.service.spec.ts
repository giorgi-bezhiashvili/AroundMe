import { Test, TestingModule } from '@nestjs/testing';
import jwt from 'jsonwebtoken';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;
  let userModel: { create: jest.Mock };

  beforeEach(async () => {
    userModel = { create: jest.fn() };

    const module: TestingModule = await Test.createTestingModule({
      providers: [AuthService, { provide: 'UserModel', useValue: userModel }],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('includes the user role in the JWT and auth response', async () => {
    userModel.create.mockResolvedValue({
      _id: { toString: () => 'user-id' },
      email: 'admin@example.com',
      userName: 'admin',
      password: 'hashed-password',
      role: 'admin',
    });

    const response = await service.register({
      email: 'admin@example.com',
      userName: 'admin',
      password: 'password',
    });
    const payload = jwt.verify(
      response.access_token,
      process.env.JWT_SECRET ?? 'dev-secret',
    );

    expect(payload).toMatchObject({ role: 'admin' });
    expect(response.user.role).toBe('admin');
  });
});
