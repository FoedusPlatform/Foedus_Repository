export interface User {
  id: string;
  email: string;
  passwordHash: string;
  createdAt: Date;
}

export interface NewUser {
  email: string;
  passwordHash: string;
}