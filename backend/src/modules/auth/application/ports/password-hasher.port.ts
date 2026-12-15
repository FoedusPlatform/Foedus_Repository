//symbol for injection of the real password hasher in @Inject(Password_hasher)
export const PASSWORD_HASHER = Symbol('PASSWORD_HASHER');


//contract for password hasher
export interface PasswordHasher {

  hash(password: string): Promise<string>;

  compare(password: string, passwordHash: string): Promise<boolean>;
}