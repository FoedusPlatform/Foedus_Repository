import { UserRepository, DuplicateEmailError } from '../../domain/repositories/user.repository';
import { PasswordHasher } from '../ports/password-hasher.port';

export interface RegisterUserInput {
  email: string;
  password: string;
}

export interface RegisterUserOutput {
  id: string;
  email: string;
  createdAt: Date;
}

export class RegisterUserUseCase {
  constructor(private readonly userRepository: UserRepository, private readonly passwordHasher: PasswordHasher) {}

  async execute(input: RegisterUserInput): Promise<RegisterUserOutput> {
    const email = input.email.trim().toLowerCase();
    const existingUser = await this.userRepository.findByEmail(email);

    if (existingUser) {
      throw new DuplicateEmailError();
    }

    const passwordHash = await this.passwordHasher.hash(input.password);

    const user = await this.userRepository.create({
      email,
      passwordHash,
    });

    return {
      id: user.id,
      email: user.email,
      createdAt: user.createdAt,
    };
  }
}

