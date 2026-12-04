/**
 * Common type definitions used across the application
 */

export interface AuthenticatedUser {
  id: string;
  email: string;
  role: string;
  school_id: string;
  batch_id?: string; // Optional batch_id for user's current batch enrollment
}

export interface RequestWithUser {
  user: AuthenticatedUser;
}

export type UserRole = 'admin' | 'teacher' | 'student';

export interface SchoolContext {
  school_id: string;
  user_id: string;
  role: UserRole;
}
