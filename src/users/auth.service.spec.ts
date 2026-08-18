import { Test } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { UsersService } from './users.service';
import { User } from './user.entity';
import { BadRequestException, NotFoundException } from '@nestjs/common';

describe('AuthService', () => {
  let service: AuthService;
  let fakeUsersService: Partial<UsersService>;

  beforeEach(async () => {
    const users: User[] = [];

    fakeUsersService = {
      find: (email: string) => {
        const filteredUsers = users.filter((user) => user.email === email);
        return Promise.resolve(filteredUsers);
      },
      create: (email: string, password: string) => {
        const user = { id: users.length, email, password } as User;
        users.push(user);
        return Promise.resolve(user);
      }
    };

    const module = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UsersService, useValue: fakeUsersService }
      ]
    }).compile();

    service = module.get(AuthService);
  });

  it('Can create an instance of auth service', async () => {
    expect(service).toBeDefined();
  });

  it('Creates a new user with a salter and hashed password', async () => {
    const user = await service.signup('test@gmail.com', '123');

    expect(user).toBeDefined();
    expect(user.password).not.toEqual('123');
  });

  it('throws an error if user signs up with email that in use', async () => {
    await service.signup('test@gmail.com', '123');

    await expect(service.signup('test@gmail.com', '123')).rejects.toThrow(
      BadRequestException
    );
  });

  it('throws if sigin is called with unused email', async () => {
    await expect(service.signin('dasdsadas@gmail.com', '123')).rejects.toThrow(
      NotFoundException
    );
  });

  it('throws if user provides wrong password', async () => {
    await service.signup('dasdsadas@gmail.com', '123');

    await expect(service.signin('dasdsadas@gmail.com', '122')).rejects.toThrow(
      BadRequestException
    );
  });
});
