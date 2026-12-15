import { RegisterUserUseCase } from './register-user.use-case';
import { UserRepository, DuplicateEmailError } from '../../domain/repositories/user.repository';
import { PasswordHasher } from '../ports/password-hasher.port';

describe('RegisterUserUseCase', () => {
  let repository: jest.Mocked<UserRepository>;
  let hasher: jest.Mocked<PasswordHasher>;
  let useCase: RegisterUserUseCase;

  const createdAt = new Date();

  const user = {
    id: '9ac70d45-9a53-47e3-a5f9-09e58b920c22',
    email: 'cliente@example.com',
    passwordHash: 'fake-hash',
    createdAt,
  };

  beforeEach(() => {
    repository = {
      findByEmail: jest.fn(),
      findById: jest.fn(),
      create: jest.fn(),
    };

    hasher = {
      hash: jest.fn(),
      compare: jest.fn(),
    };

    useCase = new RegisterUserUseCase(repository, hasher);
  });

  it('registra un usuario sin exponer el hash', async () => {
    repository.findByEmail.mockResolvedValue(null);
    hasher.hash.mockResolvedValue('fake-hash');
    repository.create.mockResolvedValue(user);

    const result = await useCase.execute({
      email: 'CLIENTE@example.com',
      password: 'EjemploSeguro2026!',
    });

    expect(repository.findByEmail).toHaveBeenCalledWith('cliente@example.com');
    expect(hasher.hash).toHaveBeenCalledWith('EjemploSeguro2026!');

    expect(repository.create).toHaveBeenCalledWith({
      email: 'cliente@example.com',
      passwordHash: 'fake-hash',
    });

    expect(result).toEqual({
      id: user.id,
      email: user.email,
      createdAt,
    });

    expect(result).not.toHaveProperty('passwordHash');
  });

  it('rechaza un correo registrado', async () => {
    repository.findByEmail.mockResolvedValue(user);

    await expect(useCase.execute({ email: user.email, password: 'EjemploSeguro2026!' })).rejects.toBeInstanceOf(DuplicateEmailError);

    expect(hasher.hash).not.toHaveBeenCalled();
    expect(repository.create).not.toHaveBeenCalled();
  });

  it('propaga el conflicto de unicidad del repositorio', async () => {
    repository.findByEmail.mockResolvedValue(null);
    hasher.hash.mockResolvedValue('fake-hash');
    repository.create.mockRejectedValue(new DuplicateEmailError());

    await expect(useCase.execute({ email: user.email, password: 'EjemploSeguro2026!' })).rejects.toBeInstanceOf(DuplicateEmailError);
  });
});
