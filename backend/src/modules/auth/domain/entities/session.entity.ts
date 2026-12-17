export class Session {
  id!: string;
  userId!: string;
  refreshHash!: string;
  expiresAt!: Date;
  revokedAt!: Date | null;
}

export class NewSession {
  userId!: string;
  refreshHash!: string;
  expiresAt!: Date;
}