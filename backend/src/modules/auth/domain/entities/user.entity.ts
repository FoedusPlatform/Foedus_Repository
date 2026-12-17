export class User {
  id!: string;
  email!: string;
  passwordHash!: string;
  createdAt!: Date;
}

export class NewUser {
  email!: string;
  passwordHash!: string;
}