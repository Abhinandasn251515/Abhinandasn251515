export type UserRole = 'customer' | 'admin';

export interface User {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateUserInput {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  role?: UserRole;
}
