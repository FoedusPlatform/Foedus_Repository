import { NewUser, User } from '../entities/user.entity';


//symbol to inject the user repository into the service
//preview to use the injection as this example: @Inject(USER_REPOSITORY) private readonly userRepository: UserRepository
//So UserRepository is the contract but not the implementation, Inject will call the real one, the type only calls the interface here.
export const USER_REPOSITORY = Symbol('USER_REPOSITORY');


//contract for user repository
export interface UserRepository {
  findByEmail(email: string): Promise<User | null>;

  findById(id: string): Promise<User | null>;

  create(user: NewUser): Promise<User>;
}


//duplicate email error we will use always in this situation
export class DuplicateEmailError extends Error {
  constructor() {
    super('El correo ya está registrado');
    this.name = 'DuplicateEmailError';
  }
}